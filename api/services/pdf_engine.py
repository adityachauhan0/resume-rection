import pdfplumber
import io

def extract_text_from_pdf(file_input) -> str:
    """
    Extracts all text from a PDF file. 
    Accepts file_path (str) or file_content (bytes).
    """
    full_text = ""
    try:
        # Check if input is bytes (from API upload)
        if isinstance(file_input, bytes):
            pdf_file = io.BytesIO(file_input)
        else:
            # Assume it's a file path string
            pdf_file = file_input

        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    full_text += text + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""
        
    return full_text.strip()
