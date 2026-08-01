import axios from "axios";
import * as cheerio from "cheerio";

export async function scrapeFlipkartProduct(url) {
  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    const $ = cheerio.load(data);

    // Flipkart frequently changes its CSS classes. Here are the most common ones.
    // If scraping stops working, inspect the Flipkart page and update these classes.
    const title = $('.B_NuCI').text() || $('.vuwz7o').text() || $('title').text().replace(' - Buy', '');
    
    // Extract price and convert to Number (e.g., "₹15,999" -> 15999)
    const priceText = $('div._30jeq3._16Jk6d').text() || $('div.Nx9bqj.CxhGGd').text();
    const price = priceText ? Number(priceText.replace(/[^0-9.-]+/g, "")) : 0;
    
    // Extract high-quality image
    const image = $('img._396cs4._2amPTt').attr('src') || $('img.DByuf4.jxLEkR').attr('src');
    
    // Extract description
    const description = $('div._1mXcCf').text() || $('div.R6b5En').text() || 'Imported from Flipkart';

    return {
      title: title.trim(),
      price: price,
      images: image ? [image.replace("128/128", "800/800")] : [],
      description: description.trim(),
    };
  } catch (error) {
    console.error("Scraping failed:", error.message);
    throw new Error("Could not scrape data from this Flipkart URL.");
  }
}