import * as XLSX from "xlsx"
import mammoth from "mammoth/mammoth.browser"

const mammothApi = mammoth?.convertToHtml ? mammoth : mammoth?.default

window.BkeOfficePreview = {
  XLSX,
  mammoth: mammothApi
}
