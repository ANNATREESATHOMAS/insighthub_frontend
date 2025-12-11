import { BlobServiceClient } from "@azure/storage-blob";

/**
 * Azure is enabled if:
 *  - USE_AZURE_BLOB === "true"
 *  - and a non-empty connection string is present
 */
export function isAzureEnabled() {
    const flag = process.env.USE_AZURE_BLOB === "true";
    const conn = process.env.AZURE_STORAGE_CONNECTION_STRING || "";

    const enabled = flag && conn.trim().length > 0;

    console.log(
        "[Azure] isAzureEnabled?",
        "flag=", flag,
        "connLen=", conn.trim().length,
        "=>",
        enabled
    );

    return enabled;
}

/**
 * Upload a local file to Azure Blob Storage and return its blob URL.
 * Assumes isAzureEnabled() has already returned true.
 */
export async function uploadToAzureBlob(localFilePath, fileName) {
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    const containerName = process.env.AZURE_BLOB_CONTAINER || "insighthub-videos";

    console.log("[Azure] Connecting with container:", containerName);

    const serviceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = serviceClient.getContainerClient(containerName);

    // Create the container if it doesn't exist
    await containerClient.createIfNotExists();

    const blobClient = containerClient.getBlockBlobClient(fileName);

    console.log("[Azure] Uploading file to blob:", fileName);
    await blobClient.uploadFile(localFilePath, {
        blobHTTPHeaders: { blobContentType: "video/mp4" },
    });

    console.log("[Azure] Upload complete. Blob URL:", blobClient.url);
    return blobClient.url;
}
