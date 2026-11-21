export function readError(error) {
  const data = error?.data || {};
  const nested = data.data || {};
  return {
    message: data.statusMessage || data.message || error?.statusMessage || "Something went wrong.",
    fields: data.fields || nested.fields || {},
  };
}

export async function adminRequest(url, options) {
  try {
    return await $fetch(url, options);
  } catch (error) {
    throw readError(error);
  }
}
