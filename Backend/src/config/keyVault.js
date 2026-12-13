
const { DefaultAzureCredential } = require("@azure/identity");
const { SecretClient } = require("@azure/keyvault-secrets");

const loadKeyVaultSecrets = async () => {
    const vaultUrl = process.env.KEY_VAULT_URL;

    if (!vaultUrl) {
        throw new Error("KEY_VAULT_URL is missing from .env");
    }

    const credential = new DefaultAzureCredential();
    const client = new SecretClient(vaultUrl, credential);

    const secretMappings = {
        MONGODB_URL: "MONGODB-URL",
        GEMINI_API_KEY: "GEMINI-API-KEY",
        JWT_SECRET: "JWT-SECRET"
    };

    for (const [envName, secretName] of Object.entries(secretMappings)) {
        const secret = await client.getSecret(secretName);

        if (!secret.value) {
            throw new Error(`Secret value missing: ${secretName}`);
        }

        process.env[envName] = secret.value;
    }

    console.log("Azure Key Vault secrets loaded successfully.");
};

module.exports = loadKeyVaultSecrets;
