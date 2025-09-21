import api from "./api";

const recruiterService = {
  async getProfile() {
    const response = await api.get("/recruiter/profile");
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await api.put("/recruiter/profile", profileData);
    return response.data;
  },

  async createProfile(profileData) {
    const response = await api.post("/recruiter/profile", profileData);
    return response.data;
  },

  async searchCandidates(searchParams) {
    const response = await api.get("/recruiter/search", { params: searchParams });
    return response.data;
  },

  async getCandidateProfile(candidateId) {
    const response = await api.get(`/recruiter/candidates/${candidateId}`);
    return response.data;
  },

  async getAllCandidates() {
    const response = await api.get("/recruiter/candidates");
    return response.data;
  },

  async downloadResume(resumeId) {
    const response = await api.get(`/recruiter/resume/${resumeId}`, {
      responseType: "blob",
    });
    return response;
  },
};

export default recruiterService;
