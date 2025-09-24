document.addEventListener('DOMContentLoaded', () => {
    // TOAST
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
    function showToast(msg, type='info') {
      const t = document.createElement('div');
      t.className = `toast ${type}`;
      t.textContent = msg;
      toastContainer.appendChild(t);
      requestAnimationFrame(() => t.classList.add('show'));
      setTimeout(() => t.classList.remove('show'), 4000);
      setTimeout(() => t.remove(), 4500);
    }
  
    // ENTROPY OVERLAY
    const overlay = document.getElementById('entropy-overlay');
    const countEl = document.getElementById('entropy-count');
    const entropy = [];
    document.body.addEventListener('mousemove', function onMove(e) {
      if (entropy.length < 100) {
        entropy.push(e.clientX & 0xff, e.clientY & 0xff);
        countEl.textContent = Math.min(entropy.length, 100);
      }
      if (entropy.length >= 100) {
        document.body.removeEventListener('mousemove', onMove);
        overlay.style.display = 'none';
        showToast('Entropy collected, ready!', 'success');
      }
    });
  
    // DARK MODE
    const darkToggle = document.getElementById('toggle-dark');
    darkToggle.addEventListener('click', () => {
      const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      darkToggle.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
      showToast(`${theme.charAt(0).toUpperCase()+theme.slice(1)} mode enabled`, 'info');
    });
  
    // NAVIGATION
    const sections = [...document.querySelectorAll('section')];
    const links    = [...document.querySelectorAll('nav a')];
    function navigate() {
      const id = location.hash.slice(1) || 'about';
      sections.forEach(s => s.id === id ? s.classList.add('active') : s.classList.remove('active'));
      links.forEach(a => a.id === `nav-${id}` ? a.classList.add('active') : a.classList.remove('active'));
      window.scrollTo({ top:0, behavior:'smooth' });
    }
    window.addEventListener('hashchange', navigate);
    navigate();
  
    // ADVANCED OPTIONS
    const toggleAdv = document.getElementById('toggle-adv');
    const advOpts   = document.getElementById('adv-options');
    const algoSel   = document.getElementById('gen-algo');
    const rsaLabel  = document.getElementById('rsa-size-label');
    toggleAdv.addEventListener('click', () => {
      const show = !advOpts.classList.toggle('adv-hidden');
      toggleAdv.textContent = show ? 'Hide Advanced Options' : 'Show Advanced Options';
    });
    algoSel.addEventListener('change', () => {
      rsaLabel.classList.toggle('adv-hidden', algoSel.value !== 'rsa');
    });
  
    // GENERIC DOWNLOAD HELPER
    function downloadFile(name, content) {
      const blob = new Blob([content], { type: 'text/plain' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url; a.download = name; a.click();
      URL.revokeObjectURL(url);
    }
  
    // WRAPPER FOR PGP OPERATIONS
    function setupForm(formId, handler) {
      document.getElementById(formId).addEventListener('submit', async e => {
        e.preventDefault();
        try {
          await handler();
        } catch (err) {
          showToast(`${formId} failed: ${err.message}`, 'error');
        }
      });
    }

    // ELEMENT REFERENCES
    const genName = document.getElementById('gen-name');
    const genEmail = document.getElementById('gen-email');
    const genExpire = document.getElementById('gen-expire');
    const genPass = document.getElementById('gen-passphrase');
    const genRsaBits = document.getElementById('gen-rsa-bits');
    const outputKeygen = document.getElementById('output-keygen');
    const downloadPub = document.getElementById('download-pub');
    const downloadPriv = document.getElementById('download-priv');

    // KEY GENERATION
    setupForm('form-keygen', async () => {
      const name  = genName.value, email = genEmail.value;
      const opts  = { userIDs:[{name,email}], type:'ecc', curve:'curve25519' };
      if (!advOpts.classList.contains('adv-hidden')) {
        if (algoSel.value === 'rsa') {
          opts.type = 'rsa';
          opts.rsaBits = +genRsaBits.value;
        }
        if (+genExpire.value > 0) opts.keyExpirationTime = +genExpire.value * 86400;
        if (genPass.value) opts.passphrase = genPass.value;
      }
      const key = await openpgp.generateKey(opts);
      outputKeygen.textContent = key.publicKey + '\n' + key.privateKey;
      downloadPub.classList.remove('hidden');
      downloadPriv.classList.remove('hidden');
      downloadPub.onclick = () => downloadFile('public.asc', key.publicKey);
      downloadPriv.onclick = () => downloadFile('private.asc', key.privateKey);
      showToast('Keypair generated', 'success');
    });

    // ENCRYPT
    const encryptMessage = document.getElementById('encrypt-message');
    const encryptPubkey = document.getElementById('encrypt-pubkey');
    const outputEncrypt = document.getElementById('output-encrypt');
    const downloadEncrypted = document.getElementById('download-encrypted');
    setupForm('form-encrypt', async () => {
      const message = await openpgp.createMessage({ text: encryptMessage.value });
      const publicKey = await openpgp.readKey({ armoredKey: encryptPubkey.value });
      const encrypted = await openpgp.encrypt({ message, encryptionKeys: publicKey });
      outputEncrypt.textContent = encrypted;
      downloadEncrypted.classList.remove('hidden');
      downloadEncrypted.onclick = () => downloadFile('encrypted.asc', encrypted);
      showToast('Message encrypted', 'success');
    });

    // DECRYPT
    const decryptMessage = document.getElementById('decrypt-message');
    const decryptPrivkey = document.getElementById('decrypt-privkey');
    const decryptPassphrase = document.getElementById('decrypt-passphrase');
    const outputDecrypt = document.getElementById('output-decrypt');
    setupForm('form-decrypt', async () => {
      const message = await openpgp.readMessage({ armoredMessage: decryptMessage.value });
      const privateKey = await openpgp.readPrivateKey({ armoredKey: decryptPrivkey.value });
      const decryptedPrivateKey = await openpgp.decryptKey({ privateKey, passphrase: decryptPassphrase.value || undefined });
      const { data: decrypted } = await openpgp.decrypt({ message, decryptionKeys: decryptedPrivateKey });
      outputDecrypt.textContent = decrypted;
      showToast('Message decrypted', 'success');
    });

    // SIGN
    const signMessage = document.getElementById('sign-message');
    const signPrivkey = document.getElementById('sign-privkey');
    const signPassphrase = document.getElementById('sign-passphrase');
    const outputSign = document.getElementById('output-sign');
    const downloadSignature = document.getElementById('download-signature');
    setupForm('form-sign', async () => {
      const message = await openpgp.createMessage({ text: signMessage.value });
      const privateKey = await openpgp.readPrivateKey({ armoredKey: signPrivkey.value });
      const decryptedPrivateKey = await openpgp.decryptKey({ privateKey, passphrase: signPassphrase.value || undefined });
      const signature = await openpgp.sign({ message, signingKeys: decryptedPrivateKey });
      outputSign.textContent = signature;
      downloadSignature.classList.remove('hidden');
      downloadSignature.onclick = () => downloadFile('signature.asc', signature);
      showToast('Message signed', 'success');
    });

    // VERIFY
    const verifyMessage = document.getElementById('verify-message');
    const verifyPubkey = document.getElementById('verify-pubkey');
    const outputVerify = document.getElementById('output-verify');
    setupForm('form-verify', async () => {
      const signedMessage = await openpgp.readCleartextMessage({ cleartextMessage: verifyMessage.value });
      const publicKey = await openpgp.readKey({ armoredKey: verifyPubkey.value });
      const verification = await openpgp.verify({ message: signedMessage, verificationKeys: publicKey });
      const { verified } = verification.signatures[0];
      outputVerify.textContent = verified ? 'Signature is valid' : 'Signature is invalid';
      showToast(verified ? 'Signature verified' : 'Signature invalid', verified ? 'success' : 'error');
    });

    // REVOKE
    const revokePrivkey = document.getElementById('revoke-privkey');
    const revokePassphrase = document.getElementById('revoke-passphrase');
    const revokeReason = document.getElementById('revoke-reason');
    const revokeDescription = document.getElementById('revoke-description');
    const outputRevoke = document.getElementById('output-revoke');
    const downloadRevocation = document.getElementById('download-revocation');
    setupForm('form-revoke', async () => {
      const privateKey = await openpgp.readPrivateKey({ armoredKey: revokePrivkey.value });
      const decryptedPrivateKey = await openpgp.decryptKey({ privateKey, passphrase: revokePassphrase.value || undefined });
      const revocationCertificate = await openpgp.revokeKey({ key: decryptedPrivateKey, reasonForRevocation: { flag: +revokeReason.value, string: revokeDescription.value } });
      outputRevoke.textContent = revocationCertificate;
      downloadRevocation.classList.remove('hidden');
      downloadRevocation.onclick = () => downloadFile('revocation.asc', revocationCertificate);
      showToast('Revocation certificate generated', 'success');
    });

    // IMPORT
    const importKey = document.getElementById('import-key');
    const keyList = document.getElementById('key-list');
    function updateKeyList() {
      const keys = JSON.parse(localStorage.getItem('keys') || '[]');
      keyList.innerHTML = '<h3>Imported Keys</h3>' + keys.map((k, i) => `<div><pre>${k.armored.slice(0, 100)}...</pre><button onclick="useKey(${i})">Use</button></div>`).join('');
    }
    window.useKey = (i) => {
      const keys = JSON.parse(localStorage.getItem('keys') || '[]');
      navigator.clipboard.writeText(keys[i].armored);
      showToast('Key copied to clipboard', 'info');
    };
    updateKeyList();
    setupForm('form-import', async () => {
      const key = await openpgp.readKey({ armoredKey: importKey.value });
      let keys = JSON.parse(localStorage.getItem('keys') || '[]');
      keys.push({ armored: importKey.value, type: key.keyPacket.tag === 6 ? 'public' : 'private' });
      localStorage.setItem('keys', JSON.stringify(keys));
      updateKeyList();
      showToast('Key imported', 'success');
    });

  });
  