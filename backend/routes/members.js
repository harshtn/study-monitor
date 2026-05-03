const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Member = require('../models/Member');

// Set up storage for multer (saves to backend/uploads/)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// POST /api/members - Create a new member, handles image upload
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, rollNumber, year, degree, aboutProject, hobbies, certificate, internship, aboutAim } = req.body;
    let imageFilename = '';
    
    if (req.file) {
      imageFilename = req.file.filename;
    }

    const newMember = new Member({
      name,
      rollNumber,
      year,
      degree,
      aboutProject,
      hobbies,
      certificate,
      internship,
      aboutAim,
      image: imageFilename,
    });

    const savedMember = await newMember.save();
    res.status(201).json(savedMember);
  } catch (error) {
    console.error('Error adding member:', error);
    res.status(500).json({ message: 'Server error adding member' });
  }
});

// GET /api/members - Get all members
router.get('/', async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    res.json(members);
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ message: 'Server error fetching members' });
  }
});

// GET /api/members/:id - Get member by ID
router.get('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    res.json(member);
  } catch (error) {
    console.error('Error fetching member:', error);
    res.status(500).json({ message: 'Server error fetching member details' });
  }
});

// PUT /api/members/:id - Update member
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { name, rollNumber, year, degree, aboutProject, hobbies, certificate, internship, aboutAim } = req.body;
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    member.name = name || member.name;
    member.rollNumber = rollNumber || member.rollNumber;
    member.year = year || member.year;
    member.degree = degree || member.degree;
    member.aboutProject = aboutProject || member.aboutProject;
    member.hobbies = hobbies || member.hobbies;
    member.certificate = certificate || member.certificate;
    member.internship = internship || member.internship;
    member.aboutAim = aboutAim || member.aboutAim;

    if (req.file) {
      member.image = req.file.filename;
    }

    const updatedMember = await member.save();
    res.json(updatedMember);
  } catch (error) {
    console.error('Error updating member:', error);
    res.status(500).json({ message: 'Server error updating member' });
  }
});

// DELETE /api/members/:id - Delete member
router.delete('/:id', async (req, res) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    console.error('Error deleting member:', error);
    res.status(500).json({ message: 'Server error deleting member' });
  }
});

module.exports = router;
