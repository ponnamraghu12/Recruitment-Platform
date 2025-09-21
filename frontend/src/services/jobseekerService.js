import api from "./api";

const jobseekerService = {
  async getProfile() {
    const response = await api.get("/jobseeker/profile");
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await api.put("/jobseeker/profile", profileData);
    return response.data;
  },

  async createProfile(profileData) {
    const response = await api.post("/jobseeker/profile", profileData);
    return response.data;
  },

  async uploadResume(file) {
    const formData = new FormData();
    formData.append("resume", file);

    const response = await api.post("/jobseeker/upload-resume", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async getResumes() {
    const response = await api.get("/jobseeker/resumes");
    return response.data;
  },

  async deleteResume(resumeId) {
    const response = await api.delete(`/jobseeker/resumes/${resumeId}`);
    return response.data;
  },

  async chatbotInteraction(message) {
    const response = await api.post("/jobseeker/chatbot", { message });
    return response.data;
  },
};

export default jobseekerService;
