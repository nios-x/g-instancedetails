import express from "express";
import { execa } from "execa";

const app = express();

app.get("/mig-details", async (req, res) => {
  try {
    const migName = req.query.mig;

    if (!migName) {
      return res.status(400).json({
        error: "Provide MIG name ?mig=your-mig"
      });
    }

    // Get project
    const { stdout: project } = await execa(
      "gcloud",
      ["config", "get-value", "project"]
    );

    // Get zone
    const { stdout: zone } = await execa(
      "gcloud",
      ["config", "get-value", "compute/zone"]
    );

    // Get instances in MIG
    const { stdout } = await execa("gcloud", [
      "compute",
      "instance-groups",
      "managed",
      "list-instances",
      migName,
      "--zone",
      zone.trim(),
      "--format=json"
    ]);

    const instances = JSON.parse(stdout);

    res.json({
      project: project.trim(),
      zone: zone.trim(),
      mig: migName,
      instances
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
app.get("/all-migs", async (req, res) => {
  try {
    const { stdout } = await execa("gcloud", [
      "compute",
      "instance-groups",
      "managed",
      "list",
      "--format=json"
    ]);

    const migs = JSON.parse(stdout);

    res.json(migs);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Server running");
});
