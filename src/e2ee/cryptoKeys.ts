

export async function generateRsaKeyPair() {
    const keyPair = await window.crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 4096,
            publicExponent: new Uint8Array([1, 0, 1]), // 65537
            hash: "SHA-256",
        },
        true, // cho phép export key
        ["encrypt", "decrypt", "wrapKey", "unwrapKey"]
    );

    // Xuất public key (SPKI)
    const spki = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
    const publicKeyBase64 = arrayBufferToBase64(spki);

    // Xuất private key (PKCS8)
    const pkcs8 = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    const privateKeyBase64 = arrayBufferToBase64(pkcs8);

    return { publicKey: publicKeyBase64, privateKey: privateKeyBase64 };
}

// Hàm chuyển ArrayBuffer -> Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary); // Base64 encode
}


// plaintext -> ciphertext (base64url)
export async function encryptWithPublicKey(publicKeyBase64: string, plaintext: string): Promise<string> {
    const publicKey = await importPublicKey(publicKeyBase64);

    const encoded = strToUtf8(plaintext);
    const ciphertext = await window.crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        publicKey,
        encoded
    );
    return arrayBufferToBase64(ciphertext);
}

export async function decryptWithPrivateKey(privateKeyBase64: string, ciphertextB64u: string): Promise<string> {
    const privateKey = await importPrivateKey(privateKeyBase64);
    const ciphertext = fromB64u(ciphertextB64u);
    const plaintextBuf = await window.crypto.subtle.decrypt(
        { name: "RSA-OAEP" },
        privateKey,
        ciphertext
    );
    return utf8ToStr(plaintextBuf);
}

export function fromB64u(b64u: string): ArrayBuffer {
    // Chuyển base64url về base64 chuẩn
    const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/");
    // Bổ sung padding nếu thiếu
    const pad = b64.length % 4 ? 4 - (b64.length % 4) : 0;
    const padded = b64 + "=".repeat(pad);

    // Giải mã
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}

// ArrayBuffer -> UTF-8 string
export function utf8ToStr(buf: ArrayBuffer): string {
    return new TextDecoder().decode(new Uint8Array(buf));
}

export function strToUtf8(s: string): ArrayBuffer {
    return new TextEncoder().encode(s).buffer;
}

// Base64 -> ArrayBuffer
function base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}

// Import PublicKey từ Base64
export async function importPublicKey(base64: string): Promise<CryptoKey> {
    const spki = base64ToArrayBuffer(base64);
    return window.crypto.subtle.importKey(
        "spki",
        spki,
        {
            name: "RSA-OAEP",
            hash: "SHA-256",
        },
        true, // cho phép export lại
        ["encrypt", "wrapKey"]
    );
}

// Import PrivateKey từ Base64
export async function importPrivateKey(base64: string): Promise<CryptoKey> {
    const pkcs8 = base64ToArrayBuffer(base64);
    return window.crypto.subtle.importKey(
        "pkcs8",
        pkcs8,
        {
            name: "RSA-OAEP",
            hash: "SHA-256",
        },
        true, // cho phép export lại
        ["decrypt", "unwrapKey"]
    );
}
