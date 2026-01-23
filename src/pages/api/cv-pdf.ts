import type { APIRoute } from "astro";
import { chromium } from "playwright";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const baseUrl = url.origin;
  const cvUrl = `${baseUrl}/cv/`;

  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    });

    const page = await browser.newPage();

    await page.goto(cvUrl, {
      waitUntil: "networkidle",
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      margin: {
        top: "15mm",
        right: "15mm",
        bottom: "15mm",
        left: "15mm",
      },
      printBackground: true,
      displayHeaderFooter: false,
    });

    await browser.close();

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="Alexander_Bartley_Nees_CV.pdf"',
      },
    });
  } catch (error) {
    if (browser) {
      await browser.close();
    }
    console.error("PDF generation error:", error);
    return new Response(JSON.stringify({ error: "Failed to generate PDF" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};
