export const modifyPayload = (values: any) => {
  const obj = { ...values };

  // Handle both 'file' and 'files' for backward compatibility
  const file = obj["file"];
  const files = obj["files"];

  delete obj["file"];
  delete obj["files"];

  const data = JSON.stringify(obj);
  const formData = new FormData();

  formData.append("data", data);

  // Handle single file (backward compatibility)
  if (file) {
    formData.append("file", file as Blob);
  }

  // Handle multiple files
  if (files) {
    if (Array.isArray(files)) {
      // Multiple files
      files.forEach((f: File) => {
        formData.append("file", f);
      });
    } else {
      // Single file in files field
      formData.append("file", files as Blob);
    }
  }

  return formData;
};
// export const modifyPayload = (values: any) => {
//   const obj = { ...values };
//   const file = obj["file"];
//   delete obj["file"];
//   const data = JSON.stringify(obj);
//   const formData = new FormData();
//   formData.append("data", data);
//   formData.append("file", file as Blob);

//   return formData;
// };
