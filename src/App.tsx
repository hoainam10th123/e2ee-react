import React, { use, useEffect } from 'react';
import './App.css';
import { useStore } from './store/store';
import { decryptWithPrivateKey, encryptWithPublicKey, generateRsaKeyPair } from './e2ee/cryptoKeys';


function App() {
  const { commonStore: { setToken } } = useStore();
  const [publicKey, setPublicKey] = React.useState<string>("");
  const [privateKey, setPrivateKey] = React.useState<string>("");
  const [ciphertextB64u, setCiphertextB64u] = React.useState<string>('');

  useEffect(() => {
    generateRsaKeyPair().then(keys => {
      console.log('Generated RSA Key Pair:', keys);
      setPublicKey(keys.publicKey);
      setPrivateKey(keys.privateKey);
    })
  }, []);

  const handleEncrypt = async () => {
    const message = 'Hello, this is a test message!';
    const str = await encryptWithPublicKey(publicKey, message)
    console.log('Encrypted message: ', str);
    setCiphertextB64u(str);
  }

  const handleDecrypt = async () => {
    const data = await decryptWithPrivateKey(privateKey, ciphertextB64u)
    console.log('Decrypted message: ', data);
  }


  return (
    <>
      <label>token:</label>
      <input type="text" id="token" name="token" onChange={e => setToken(e.target.value)} /><br /><br />
      <input value="Ma hoa" type='button' onClick={handleEncrypt} />
      <input value="Giai ma" type='button' onClick={handleDecrypt} />
      <br /><br />
    </>
  );
}

export default App;
