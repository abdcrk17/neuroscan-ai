const router = require("./routes/userRoutes");
const analysisRouter = require("../AnalysisService/routes/analysisRoutes");
const app = require("../../Config/Server");
require("dotenv").config();

app.use("/user", router);
app.use("/api/analyses", analysisRouter);

const USER_PORT = process.env.USER_PORT;
const port = USER_PORT || 5050;

app.listen(port, "0.0.0.0", () => {
  console.log(`server connected successfuly on ${port}`);
});
