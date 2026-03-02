// Declare lookupProduct function to take a barcode argument
// and be async since API call may take time to complete
const lookupProduct = async (barcode) => {
  // Store barcode number as string
  const upc = String(barcode);
  // Store URL with UPC inserted into it
  const url = `https://api.upcitemdb.com/prod/trial/lookup?upc=${upc}`;
  
  try {
    // Await pauses execution until fetch sends and receives
    // response from URL
    const response = await fetch(url);
    // Store response as JSON object
    const data = await response.json();
    // If API call failed
    if (data.code !== "OK") {
      // Output error code and message
      console.error(`API Error (${data.code}): ${data.message}`);
      // Stop function
      return;
    }
    // If API call returned item
    if (data.items && data.items.length > 0) {
      // Store item
      const product = data.items[0];
      // Output product title and brand
      console.log(`Title: ${product.title}`);
      console.log(`Brand: ${product.brand}`);
    } else {
      // Output if no products were found
      console.log("No items found for this barcode.");
    }
    // If there was an error, output it
  } catch (error) {
    console.error("Network or System Error:", error.message);
  }
};
// Call fuction with barcode for Coca-Cola cans
lookupProduct("049000028904");