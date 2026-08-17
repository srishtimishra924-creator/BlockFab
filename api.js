const API_URL = "http://localhost:5000/api";

export async function getDashboard() {
  const response = await fetch(
    `${API_URL}/dashboard`
  );

  if (!response.ok) {
    throw new Error("Unable to load dashboard");
  }

  return response.json();
}

export async function getBatches() {
  const response = await fetch(
    `${API_URL}/batches`
  );

  if (!response.ok) {
    throw new Error("Unable to load batches");
  }

  return response.json();
}

export async function getBatch(id) {
  const response = await fetch(
    `${API_URL}/batches/${id}`
  );

  if (!response.ok) {
    throw new Error("Batch not found");
  }

  return response.json();
}

export async function createBatch(data) {
  const response = await fetch(
    `${API_URL}/batches`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    }
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.message || "Unable to create batch"
    );
  }

  return response.json();
}

export async function addEvent(id, data) {
  const response = await fetch(
    `${API_URL}/batches/${id}/events`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    }
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.message || "Unable to add event"
    );
  }

  return response.json();
}

export async function verifyRecord(batchId, hash) {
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

  return response.json();
}