import { CosmosClient } from "@azure/cosmos";

let cosmosClient = null;
let cosmosContainer = null;

export function isCosmosEnabled() {
    const endpoint = process.env.COSMOS_DB_ENDPOINT || "";
    const key = process.env.COSMOS_DB_KEY || "";
    const dbName = process.env.COSMOS_DB_DATABASE || "";
    const containerName = process.env.COSMOS_DB_CONTAINER || "";

    const enabled =
        endpoint.trim().length > 0 &&
        key.trim().length > 0 &&
        dbName.trim().length > 0 &&
        containerName.trim().length > 0;

    console.log(
        "[Cosmos] isCosmosEnabled?",
        "endpointLen=",
        endpoint.trim().length,
        "db=",
        dbName,
        "container=",
        containerName,
        "=>",
        enabled
    );

    return enabled;
}

export async function getCosmosContainer() {
    if (cosmosContainer) return cosmosContainer;

    const endpoint = process.env.COSMOS_DB_ENDPOINT;
    const key = process.env.COSMOS_DB_KEY;
    const databaseId = process.env.COSMOS_DB_DATABASE || "insighthub-db";
    const containerId = process.env.COSMOS_DB_CONTAINER || "videos";

    cosmosClient = new CosmosClient({ endpoint, key });

    console.log("[Cosmos] Ensuring database + container exist...");

    const { database } = await cosmosClient.databases.createIfNotExists({
        id: databaseId,
    });

    const { container } = await database.containers.createIfNotExists({
        id: containerId,
        partitionKey: { paths: ["/id"] },
    });

    console.log(
        `[Cosmos] Ready. Database: ${databaseId}, Container: ${containerId}`
    );

    cosmosContainer = container;
    return cosmosContainer;
}
