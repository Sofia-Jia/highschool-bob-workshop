#!/usr/bin/env python3
"""
Convert HTML to PDF and PNG using various methods
"""
import subprocess
import sys
import os

def try_weasyprint():
    """Try using WeasyPrint"""
    try:
        import weasyprint
        print("Using WeasyPrint...")
        html = weasyprint.HTML(filename='convert_readme.html')
        html.write_pdf('README.pdf')
        print("✓ PDF created: README.pdf")
        return True
    except ImportError:
        print("WeasyPrint not available")
        return False
    except Exception as e:
        print(f"WeasyPrint error: {e}")
        return False

def try_pdfkit():
    """Try using pdfkit (wkhtmltopdf wrapper)"""
    try:
        import pdfkit
        print("Using pdfkit...")
        pdfkit.from_file('convert_readme.html', 'README.pdf')
        print("✓ PDF created: README.pdf")
        return True
    except ImportError:
        print("pdfkit not available")
        return False
    except Exception as e:
        print(f"pdfkit error: {e}")
        return False

def try_playwright():
    """Try using Playwright"""
    try:
        from playwright.sync_api import sync_playwright
        print("Using Playwright...")
        
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            page.goto(f'file://{os.path.abspath("convert_readme.html")}')
            
            # Save as PDF
            page.pdf(path='README.pdf', format='A4', print_background=True)
            print("✓ PDF created: README.pdf")
            
            # Take full page screenshot
            page.set_viewport_size({"width": 1200, "height": 800})
            page.screenshot(path='README.png', full_page=True)
            print("✓ Screenshot created: README.png")
            
            browser.close()
        return True
    except ImportError:
        print("Playwright not available")
        return False
    except Exception as e:
        print(f"Playwright error: {e}")
        return False

def try_pyppeteer():
    """Try using Pyppeteer"""
    try:
        import asyncio
        from pyppeteer import launch
        
        async def convert():
            print("Using Pyppeteer...")
            browser = await launch()
            page = await browser.newPage()
            await page.goto(f'file://{os.path.abspath("convert_readme.html")}')
            
            # Save as PDF
            await page.pdf({'path': 'README.pdf', 'format': 'A4', 'printBackground': True})
            print("✓ PDF created: README.pdf")
            
            # Take screenshot
            await page.setViewport({'width': 1200, 'height': 800})
            await page.screenshot({'path': 'README.png', 'fullPage': True})
            print("✓ Screenshot created: README.png")
            
            await browser.close()
        
        asyncio.get_event_loop().run_until_complete(convert())
        return True
    except ImportError:
        print("Pyppeteer not available")
        return False
    except Exception as e:
        print(f"Pyppeteer error: {e}")
        return False

def main():
    print("Attempting to convert HTML to PDF and PNG...\n")
    
    methods = [
        try_playwright,
        try_pyppeteer,
        try_weasyprint,
        try_pdfkit,
    ]
    
    for method in methods:
        if method():
            print("\n✓ Conversion successful!")
            return 0
    
    print("\n✗ All conversion methods failed.")
    print("\nTo install required packages, try:")
    print("  pip3 install playwright && playwright install chromium")
    print("  OR")
    print("  pip3 install pyppeteer")
    print("  OR")
    print("  pip3 install weasyprint")
    print("  OR")
    print("  brew install wkhtmltopdf && pip3 install pdfkit")
    return 1

if __name__ == '__main__':
    sys.exit(main())

# Made with Bob
