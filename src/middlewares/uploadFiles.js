import multer from "multer"
import fs from "fs"

const uploadDir = "./public/temp";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {     // cb stands for callback
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    // const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.originalname)
  }
})

export const upload = multer(
  {
    storage: storage,
    limits: {
      fileSize: 1 * 1024 * 1024, // 1 MB
    },
    // limits: { fileSize: 10 * 1024 * 1024 } // maximum file size 10 MB in bytes    
  }
)