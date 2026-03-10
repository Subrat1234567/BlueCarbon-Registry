const request = require('supertest');
const { app } = require('../src/server');
const { setupTestDatabase, cleanupTestDatabase, createTestUser, createTestProject, generateTestToken } = require('./setup');

describe('Projects API', () => {
  let testUser;
  let authToken;

  beforeAll(async () => {
    await setupTestDatabase();
    testUser = await createTestUser({
      email: 'projecttest@example.com',
      role: 'user'
    });
    authToken = generateTestToken(testUser);
  });

  afterAll(async () => {
    await cleanupTestDatabase();
  });

  describe('POST /api/projects', () => {
    it('should create a new project successfully', async () => {
      const projectData = {
        name: 'Test Blue Carbon Project',
        description: 'A comprehensive blue carbon restoration project focusing on mangrove ecosystems in the Florida Keys. This project aims to restore 100 hectares of degraded mangrove forests through community-based conservation efforts and sustainable management practices.',
        ecosystem_type: 'mangroves',
        project_type: 'restoration',
        start_date: '2024-01-01',
        end_date: '2025-12-31',
        project_scale: 'large',
        expected_sequestration: 1500,
        funding_source: 'Government Grant',
        country: 'United States',
        region: 'Florida',
        city: 'Miami',
        center_latitude: 25.7617,
        center_longitude: -80.1918,
        water_body_type: 'ocean',
        water_body_name: 'Atlantic Ocean',
        methodology: 'VM0033',
        monitoring_frequency: 'quarterly',
        baseline_carbon: 50,
        baseline_date: '2023-12-01',
        measurement_methods: ['satellite_imagery', 'field_surveys']
      };

      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(projectData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(projectData.name);
      expect(response.body.data.owner_id).toBe(testUser.id);
      expect(response.body.data.status).toBe('draft');
    });

    it('should fail to create project with invalid data', async () => {
      const projectData = {
        name: '', // Empty name
        description: 'Short', // Too short description
        ecosystem_type: 'invalid_type', // Invalid ecosystem type
        project_type: 'invalid_type', // Invalid project type
        start_date: 'invalid-date', // Invalid date
        end_date: '2024-01-01', // End date before start date
        country: '', // Empty country
        region: '', // Empty region
        city: '', // Empty city
        center_latitude: 200, // Invalid latitude
        center_longitude: 300, // Invalid longitude
        methodology: '', // Empty methodology
        monitoring_frequency: '' // Empty monitoring frequency
      };

      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(projectData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
      expect(response.body.errors).toBeInstanceOf(Array);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should fail to create project without authentication', async () => {
      const projectData = {
        name: 'Test Project',
        description: 'A test project description that meets the minimum length requirement',
        ecosystem_type: 'mangroves',
        project_type: 'restoration',
        start_date: '2024-01-01',
        end_date: '2025-12-31',
        country: 'United States',
        region: 'Florida',
        city: 'Miami',
        center_latitude: 25.7617,
        center_longitude: -80.1918,
        methodology: 'VM0033',
        monitoring_frequency: 'quarterly'
      };

      const response = await request(app)
        .post('/api/projects')
        .send(projectData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Access token is required');
    });
  });

  describe('GET /api/projects', () => {
    beforeEach(async () => {
      // Create test projects
      await createTestProject({
        owner_id: testUser.id,
        name: 'Project 1',
        status: 'draft'
      });
      await createTestProject({
        owner_id: testUser.id,
        name: 'Project 2',
        status: 'submitted'
      });
      await createTestProject({
        owner_id: testUser.id,
        name: 'Project 3',
        ecosystem_type: 'seagrass',
        status: 'approved'
      });
    });

    it('should get all projects for authenticated user', async () => {
      const response = await request(app)
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.pagination).toBeDefined();
    });

    it('should filter projects by status', async () => {
      const response = await request(app)
        .get('/api/projects?status=draft')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      response.body.data.forEach(project => {
        expect(project.status).toBe('draft');
      });
    });

    it('should filter projects by ecosystem type', async () => {
      const response = await request(app)
        .get('/api/projects?ecosystem_type=seagrass')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      response.body.data.forEach(project => {
        expect(project.ecosystem_type).toBe('seagrass');
      });
    });

    it('should search projects by name', async () => {
      const response = await request(app)
        .get('/api/projects?search=Project 1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].name).toBe('Project 1');
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/projects?page=1&limit=2')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(2);
      expect(response.body.pagination.current_page).toBe(1);
      expect(response.body.pagination.items_per_page).toBe(2);
    });
  });

  describe('GET /api/projects/:id', () => {
    let testProject;

    beforeEach(async () => {
      testProject = await createTestProject({
        owner_id: testUser.id,
        name: 'Test Project Details'
      });
    });

    it('should get project details by ID', async () => {
      const response = await request(app)
        .get(`/api/projects/${testProject.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testProject.id);
      expect(response.body.data.name).toBe(testProject.name);
    });

    it('should return 404 for non-existent project', async () => {
      const response = await request(app)
        .get('/api/projects/00000000-0000-0000-0000-000000000999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Project not found');
    });
  });

  describe('PUT /api/projects/:id', () => {
    let testProject;

    beforeEach(async () => {
      testProject = await createTestProject({
        owner_id: testUser.id,
        name: 'Original Project Name',
        status: 'draft'
      });
    });

    it('should update project successfully', async () => {
      const updateData = {
        name: 'Updated Project Name',
        description: 'Updated project description that meets the minimum length requirement for validation',
        ecosystem_type: 'wetlands'
      };

      const response = await request(app)
        .put(`/api/projects/${testProject.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.ecosystem_type).toBe(updateData.ecosystem_type);
    });

    it('should fail to update project with invalid data', async () => {
      const updateData = {
        name: '', // Empty name
        center_latitude: 200 // Invalid latitude
      };

      const response = await request(app)
        .put(`/api/projects/${testProject.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
    });

    it('should fail to update non-existent project', async () => {
      const updateData = {
        name: 'Updated Name'
      };

      const response = await request(app)
        .put('/api/projects/00000000-0000-0000-0000-000000000999')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Project not found');
    });
  });

  describe('POST /api/projects/:id/submit', () => {
    let testProject;

    beforeEach(async () => {
      testProject = await createTestProject({
        owner_id: testUser.id,
        status: 'draft'
      });
    });

    it('should submit project for verification', async () => {
      const response = await request(app)
        .post(`/api/projects/${testProject.id}/submit`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('submitted');
    });

    it('should fail to submit project not in draft status', async () => {
      // Update project to submitted status
      await createTestProject({
        owner_id: testUser.id,
        status: 'submitted'
      });

      const response = await request(app)
        .post(`/api/projects/${testProject.id}/submit`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Project can only be submitted from draft status');
    });
  });

  describe('DELETE /api/projects/:id', () => {
    let testProject;

    beforeEach(async () => {
      testProject = await createTestProject({
        owner_id: testUser.id
      });
    });

    it('should delete project successfully', async () => {
      const response = await request(app)
        .delete(`/api/projects/${testProject.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
    });

    it('should fail to delete non-existent project', async () => {
      const response = await request(app)
        .delete('/api/projects/00000000-0000-0000-0000-000000000999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Project not found');
    });
  });

  describe('GET /api/projects/stats', () => {
    beforeEach(async () => {
      // Create projects with different statuses
      await createTestProject({
        owner_id: testUser.id,
        status: 'draft',
        expected_sequestration: 1000
      });
      await createTestProject({
        owner_id: testUser.id,
        status: 'submitted',
        expected_sequestration: 2000
      });
      await createTestProject({
        owner_id: testUser.id,
        status: 'approved',
        expected_sequestration: 3000
      });
    });

    it('should get project statistics', async () => {
      const response = await request(app)
        .get('/api/projects/stats')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('total_projects');
      expect(response.body.data).toHaveProperty('draft_projects');
      expect(response.body.data).toHaveProperty('submitted_projects');
      expect(response.body.data).toHaveProperty('approved_projects');
      expect(response.body.data).toHaveProperty('total_expected_sequestration');
    });
  });
});
