# CommonKey

CommonKey is a client-side PGP encryption tool built with OpenPGP.js. All operations happen in your browser for maximum privacy and security.

![CommonKey Logo](assets/logo.svg)

## Features

- **Key Generation**: Generate ECC (Curve25519) or RSA key pairs with optional passphrases and expiration dates
- **Message Encryption**: Encrypt messages using a recipient's public key
- **Message Decryption**: Decrypt messages using your private key
- **Message Signing**: Sign messages with your private key to prove authenticity
- **Signature Verification**: Verify signed messages using the signer's public key
- **Key Revocation**: Generate revocation certificates for your keys
- **Key Management**: Import and manage PGP keys in a local keybox
- **Dark/Light Mode**: Toggle between dark and light themes
- **Responsive Design**: Works on desktop and mobile devices
- **Offline Support**: Progressive Web App (PWA) capabilities for offline use

## Security

- All operations are performed client-side in the browser
- No data is transmitted to any server
- Cryptographic entropy is collected from mouse movements during initialization
- Keys are stored locally in the browser's localStorage (when imported)
- Passphrases are never stored and must be provided for each operation

## Usage

1. Open `index.html` in a web browser
2. Move your mouse to generate cryptographic entropy (security initialization)
3. Use the navigation sidebar to access different features:
   - **Key Gen**: Generate new PGP key pairs
   - **Encrypt**: Encrypt messages with a recipient's public key
   - **Decrypt**: Decrypt messages with your private key
   - **Sign**: Sign messages with your private key
   - **Verify**: Verify signatures with the signer's public key
   - **Revoke**: Generate revocation certificates for your keys
   - **Keybox**: Import and manage PGP keys
   - **About**: View information about the application

### Keyboard Shortcuts

- `Ctrl+G` / `Cmd+G`: Navigate to Key Generation
- `Ctrl+E` / `Cmd+E`: Navigate to Encrypt
- `Ctrl+D` / `Cmd+D`: Navigate to Decrypt
- `Ctrl+S` / `Cmd+S`: Navigate to Sign
- `Ctrl+Shift+Y` / `Cmd+Shift+Y`: Navigate to Verify

Note: Paste (`Ctrl`/`Cmd`+`V`) is never intercepted. Shortcuts are ignored while typing in inputs, textareas, or contenteditable elements.

## Offline Archive

- Download the complete offline bundle: `assets/commonkey-offline.zip`
- Extract and open `index.html` locally. The app works offline after extraction.

## Testing

- Entropy overlay: add `?simulateEntropy=1` to the URL to auto-complete initialization during E2E runs. Use `?disableEntropy=1` to skip entirely.
- E2E flow: the first spec generates a key pair and writes the public/private keys to `cypress/fixtures/keys.json`. Subsequent specs reuse those keys.

## Technical Details

CommonKey is built with modern web technologies:

- **OpenPGP.js**: For all cryptographic operations
- **JSZip**: For handling compressed files
- **Tailwind CSS**: For styling
- **shadcn/ui**: Component library for UI elements
- **Service Worker**: For offline support and caching

## Dependencies

All dependencies are loaded from CDNs with local fallbacks:

- [OpenPGP.js](https://openpgpjs.org/) (v5.8.0) - PGP implementation in JavaScript
- [JSZip](https://stuk.github.io/jszip/) (v3.7.1) - JavaScript library for creating, reading and editing .zip files
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

## Running the Project

To run the project locally:

1. Clone or download the repository
2. Start a local web server in the project directory:
   ```bash
   python3 -m http.server 8000
   ```
3. Open your browser and navigate to `http://localhost:8000`

Alternatively, you can use any local web server like:
- Node.js: `npx http-server`
- PHP: `php -S localhost:8000`
- Apache: Serve the directory through your local Apache server

## Deployment

This project includes a GitHub Actions workflow for automatic deployment to GitHub Pages:

1. The workflow is defined in `.github/workflows/deploy.yml`
2. It automatically triggers on pushes to the `main` branch
3. It can also be manually triggered through the GitHub Actions interface

## Privacy

CommonKey is designed with privacy in mind:
- No data leaves your browser
- No tracking or analytics
- No cookies or external resources (except for CDN fallbacks)
- All operations are performed locally

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgements

- [OpenPGP.js](https://openpgpjs.org/) for the PGP implementation
- [Securenza](https://securenza.be/) for support and inspiration