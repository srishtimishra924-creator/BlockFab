const API_URL = "http://localhost:5000/api";

export async function getDashboard() {
  const response = await fetch(`${API_URL}/dashboard`);

  if (!response.ok) {
    throw new Error("Failed to load dashboard");
  }

  return response.json();
}

export async function getBatches() {
  const response = await fetch(`${API_URL}/batches`);

  if (!response.ok) {
    throw new Error("Failed to load batches");
  }

  return response.json();
}

export async function createBatch(data) {
  const response = await fetch(`${API_URL}/batches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to create batch"
    );
  }

  return result;
}

export async function addManufacturingEvent(
  batchId,
  data
) {
  const response = await fetch(
    `${API_URL}/batches/${batchId}/events`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
      "Failed to record manufacturing event"
    );
  }

  return result;
}

export async function verifyRecord(
  batchId,
  hash
) {
  const response = await fetch(
    `${API_URL}/verify`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        batchId,
        hash
      })
    }
  );

  if (!response.ok) {
    throw new Error(
      "Verification request failed"
    );
  }

  return response.json();
}

export async function getLedger() {
  const response = await fetch(
    `${API_URL}/ledger`
  );

  if (!response.ok) {
    throw new Error(
      "Failed to load blockchain ledger"
    );
  }

  return response.json();
}