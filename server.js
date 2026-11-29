import "dotenv/config";

import app from "./src/app.js";

const port = process.env.PORT || 8000;

app.listen(port, () => {
  console.log(
    `${process.env.NODE_ENV || "development"} server started on port ${port}...`,
  );
});
