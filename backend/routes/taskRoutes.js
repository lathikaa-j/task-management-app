const express = require("express");

const Task = require("../models/Task");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
router.post(
  "/",
  authMiddleware,
  async (req, res) => {

    try {

      const task = await Task.create({
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority,
        dueDate: req.body.dueDate,
        user: req.user.id
      });

      res.status(201).json(task);

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }

  }
);
router.get(
  "/",
  authMiddleware,
  async (req, res) => {

    try {

      const tasks = await Task.find({
        user: req.user.id
      });

      res.json(tasks);

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }

  }
);
router.put(
  "/:id",
  authMiddleware,
  async (req, res) => {

    try {

      const task = await Task.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user.id
        },
        req.body,
        {
          new: true
        }
      );

      if (!task) {
        return res.status(404).json({
          message: "Task not found"
        });
      }

      res.json(task);

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }

  }
);
router.delete(
  "/:id",
  authMiddleware,
  async (req, res) => {

    try {

      const task = await Task.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id
      });

      if (!task) {
        return res.status(404).json({
          message: "Task not found"
        });
      }

      res.json({
        message: "Task deleted"
      });

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }

  }
);
router.patch(
  "/:id/status",
  authMiddleware,
  async (req, res) => {

    try {

      const task = await Task.findOne({
        _id: req.params.id,
        user: req.user.id
      });

      if (!task) {
        return res.status(404).json({
          message: "Task not found"
        });
      }

      task.status = "Completed";

      await task.save();

      res.json(task);

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }

  }
);
module.exports = router;