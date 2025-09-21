// Backend - src/models/Recruiter.js
const db = require('../config/database');

class Recruiter {
  constructor(data) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.company_name = data.company_name;
    this.full_name = data.full_name;
    this.position = data.position;
    this.phone = data.phone;
    this.company_size = data.company_size;
    this.industry = data.industry;
    this.location = data.location;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(recruiterData) {
    const {
      user_id,
      company_name = '',
      full_name = '',
      position = '',
      phone = '',
      company_size = '',
      industry = '',
      location = ''
    } = recruiterData;

    const query = `
      INSERT INTO recruiters (
        user_id, company_name, full_name, position, phone,
        company_size, industry, location, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const [result] = await db.execute(query, [
      user_id,
      company_name,
      full_name,
      position,
      phone,
      company_size,
      industry,
      location
    ]);

    return result.insertId;
  }

  static async findByUserId(userId) {
    const query = 'SELECT * FROM recruiters WHERE user_id = ?';
    const [rows] = await db.execute(query, [userId]);
    return rows.length > 0 ? new Recruiter(rows[0]) : null;
  }

  static async updateProfile(userId, profileData) {
    const {
      company_name,
      full_name,
      position,
      phone,
      company_size,
      industry,
      location
    } = profileData;

    const query = `
      UPDATE recruiters 
      SET company_name = ?, full_name = ?, position = ?, phone = ?,
          company_size = ?, industry = ?, location = ?, updated_at = NOW()
      WHERE user_id = ?
    `;

    await db.execute(query, [
      company_name,
      full_name,
      position,
      phone,
      company_size,
      industry,
      location,
      userId
    ]);
  }
}

module.exports = Recruiter;

// Backend - src/models/Resume.js
const db = require('../config/database');

class Resume {
  constructor(data) {
    this.id = data.id;
    this.jobseeker_id = data.jobseeker_id;
    this.title = data.title;
    this.template = data.template;
    this.file_path = data.file_path;
    this.data = data.data;
    this.created_at = data.created_at;
  }

  static async create(resumeData) {
    const {
      jobseeker_id,
      title,
      template,
      file_path,
      data
    } = resumeData;

    const query = `
      INSERT INTO resumes (jobseeker_id, title, template, file_path, data, created_at)
      VALUES (?, ?, ?, ?, ?, NOW())
    `;

    const [result] = await db.execute(query, [
      jobseeker_id,
      title,
      template,
      file_path,
      JSON.stringify(data)
    ]);

    return result.insertId;
  }

  static async findById(id) {
    const query = 'SELECT * FROM resumes WHERE id = ?';
    const [rows] = await db.execute(query, [id]);
    return rows.length > 0 ? new Resume(rows[0]) : null;
  }

  static async findByJobseekerId(jobseekerId) {
    const query = `
      SELECT id, title, template, file_path, created_at
      FROM resumes 
      WHERE jobseeker_id = ?
      ORDER BY created_at DESC
    `;
    const [rows] = await db.execute(query, [jobseekerId]);
    return rows.map(row => new Resume(row));
  }

  static async delete(id, jobseekerId) {
    const query = 'DELETE FROM resumes WHERE id = ? AND jobseeker_id = ?';
    const [result] = await db.execute(query, [id, jobseekerId]);
    return result.affectedRows > 0;
  }

  static async findByIdAndJobseeker(id, jobseekerId) {
    const query = 'SELECT * FROM resumes WHERE id = ? AND jobseeker_id = ?';
    const [rows] = await db.execute(query, [id, jobseekerId]);
    return rows.length > 0 ? new Resume(rows[0]) : null;
  }
}

module.exports = Resume;