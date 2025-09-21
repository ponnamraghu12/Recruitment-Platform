 // Backend - src/models/JobSeeker.js
const db = require('../config/database');

class JobSeeker {
  constructor(data) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.full_name = data.full_name;
    this.phone = data.phone;
    this.location = data.location;
    this.skills = data.skills;
    this.experience_years = data.experience_years;
    this.education = data.education;
    this.certifications = data.certifications;
    this.summary = data.summary;
    this.profile_completeness = data.profile_completeness;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(jobSeekerData) {
    const {
      user_id,
      full_name = '',
      phone = '',
      location = '',
      skills = [],
      experience_years = 0,
      education = [],
      certifications = [],
      summary = ''
    } = jobSeekerData;

    const query = `
      INSERT INTO jobseekers (
        user_id, full_name, phone, location, skills, 
        experience_years, education, certifications, summary, 
        profile_completeness, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())
    `;

    const [result] = await db.execute(query, [
      user_id,
      full_name,
      phone,
      location,
      JSON.stringify(skills),
      experience_years,
      JSON.stringify(education),
      JSON.stringify(certifications),
      summary
    ]);

    return result.insertId;
  }

  static async findByUserId(userId) {
    const query = 'SELECT * FROM jobseekers WHERE user_id = ?';
    const [rows] = await db.execute(query, [userId]);
    return rows.length > 0 ? new JobSeeker(rows[0]) : null;
  }

  static async updateProfile(userId, profileData) {
    const {
      full_name,
      phone,
      location,
      skills,
      experience_years,
      education,
      certifications,
      summary
    } = profileData;

    // Calculate profile completeness
    const completenessFields = [
      full_name, phone, location, skills?.length > 0,
      experience_years !== undefined, education?.length > 0,
      summary
    ];
    const completedFields = completenessFields.filter(Boolean).length;
    const profile_completeness = Math.round((completedFields / completenessFields.length) * 100);

    const query = `
      UPDATE jobseekers 
      SET full_name = ?, phone = ?, location = ?, skills = ?, 
          experience_years = ?, education = ?, certifications = ?,
          summary = ?, profile_completeness = ?, updated_at = NOW()
      WHERE user_id = ?
    `;

    await db.execute(query, [
      full_name,
      phone,
      location,
      JSON.stringify(skills || []),
      experience_years,
      JSON.stringify(education || []),
      JSON.stringify(certifications || []),
      summary,
      profile_completeness,
      userId
    ]);

    return profile_completeness;
  }

  static async searchCandidates(filters) {
    const {
      skills = '',
      location = '',
      experience_min = 0,
      experience_max = 50,
      limit = 20,
      offset = 0
    } = filters;

    let query = `
      SELECT u.id, js.full_name, js.location, js.skills, 
             js.experience_years, js.summary, js.profile_completeness,
             js.updated_at, u.created_at
      FROM users u
      JOIN jobseekers js ON u.id = js.user_id
      WHERE u.role = 'jobseeker' AND js.profile_completeness > 30
    `;
    
    const queryParams = [];

    // Add filters
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim().toLowerCase());
      const skillsConditions = skillsArray.map(() => 'LOWER(js.skills) LIKE ?').join(' OR ');
      query += ` AND (${skillsConditions})`;
      skillsArray.forEach(skill => {
        queryParams.push(`%${skill}%`);
      });
    }

    if (location) {
      query += ` AND LOWER(js.location) LIKE ?`;
      queryParams.push(`%${location.toLowerCase()}%`);
    }

    query += ` AND js.experience_years >= ? AND js.experience_years <= ?`;
    queryParams.push(parseInt(experience_min), parseInt(experience_max));

    query += ` ORDER BY js.profile_completeness DESC, js.updated_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), parseInt(offset));

    const [candidates] = await db.execute(query, queryParams);
    return candidates.map(candidate => ({
      ...candidate,
      skills: candidate.skills ? JSON.parse(candidate.skills) : []
    }));
  }
}

module.exports = JobSeeker;
