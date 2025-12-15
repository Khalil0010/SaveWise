# SaveWise Deployment Guide

## 🚀 Deployment Overview

SaveWise can be deployed using multiple strategies depending on your infrastructure requirements and scale. This guide covers deployment options from local development to production Kubernetes clusters.

## 📋 Prerequisites

### Required Tools
- **Docker** and **Docker Compose**
- **Kubernetes** (for production)
- **Helm** (Kubernetes package manager)
- **Terraform** (for infrastructure provisioning)
- **kubectl** (Kubernetes CLI)
- **AWS CLI** or **Google Cloud CLI** (for cloud deployments)

### System Requirements
- **RAM**: 4GB minimum, 8GB recommended
- **CPU**: 2 cores minimum, 4 cores recommended
- **Storage**: 50GB minimum, SSD preferred
- **Network**: Stable internet connection for external services

## 🐳 Docker Deployment

### Local Development
```bash
# Clone repository
git clone https://github.com/your-org/savewise.git
cd savewise

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Docker
```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d

# Scale specific services
docker-compose -f docker-compose.prod.yml up -d --scale api-gateway=3
```

### Docker Compose Production Configuration
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: savewise_prod
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  redis:
    image: redis:7-alpine
    restart: always

  api-gateway:
    build:
      context: .
      dockerfile: infrastructure/docker/Dockerfile.api-gateway
    environment:
      - NODE_ENV=production
    restart: always
    deploy:
      replicas: 3
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M

volumes:
  postgres_data:
```

## ☸️ Kubernetes Deployment

### Cluster Setup
```bash
# Create namespace
kubectl create namespace savewise

# Apply base configurations
kubectl apply -f infrastructure/kubernetes/configmaps/
kubectl apply -f infrastructure/kubernetes/secrets/

# Deploy all services
kubectl apply -f infrastructure/kubernetes/deployments/

# Expose services
kubectl apply -f infrastructure/kubernetes/services/
```

### Production Kubernetes Configuration
```yaml
# infrastructure/kubernetes/deployments/api-gateway-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: savewise
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: api-gateway
        image: savewise/api-gateway:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: savewise-secrets
              key: database-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

### Horizontal Pod Autoscaler
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
  namespace: savewise
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

## ☁️ Cloud Deployment

### AWS Deployment

#### Infrastructure Setup
```bash
# Install AWS CLI and configure
aws configure

# Create S3 bucket for state
aws s3 mb s3://savewise-terraform-state

# Initialize Terraform
cd infrastructure/terraform/aws
terraform init

# Apply infrastructure
terraform plan
terraform apply
```

#### EKS Cluster Configuration
```hcl
# infrastructure/terraform/aws/eks.tf
module "eks" {
  source = "terraform-aws-modules/eks/aws"
  
  cluster_name    = "savewise-${var.environment}"
  cluster_version = "1.27"
  
  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
  
  node_groups = {
    main = {
      desired_capacity = 3
      max_capacity     = 10
      min_capacity     = 1
      
      instance_types = ["t3.medium"]
      
      k8s_labels = {
        Environment = var.environment
        Application = "savewise"
      }
    }
  }
  
  manage_aws_auth = true
}
```

#### RDS Database
```hcl
resource "aws_rds_cluster" "savewise" {
  cluster_identifier      = "savewise-${var.environment}"
  engine                 = "aurora-postgresql"
  engine_version         = "13.7"
  database_name          = "savewise"
  master_username        = var.db_username
  master_password        = var.db_password
  
  backup_retention_period = 7
  preferred_backup_window = "07:00-09:00"
  
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.savewise.name
  
  skip_final_snapshot = var.environment != "production"
}

resource "aws_db_instance" "savewise" {
  identifier         = "savewise-${var.environment}"
  cluster_identifier = aws_rds_cluster.savewise.id
  instance_class     = "db.t3.medium"
  engine            = aws_rds_cluster.savewise.engine
  engine_version    = aws_rds_cluster.savewise.engine_version
}
```

### Google Cloud Platform

#### GKE Configuration
```bash
# Create GKE cluster
gcloud container clusters create savewise \
  --zone=us-central1-a \
  --num-nodes=3 \
  --enable-autoscaling \
  --min-nodes=1 \
  --max-nodes=10 \
  --machine-type=n1-standard-2

# Configure kubectl
gcloud container clusters get-credentials savewise --zone=us-central1-a
```

#### Cloud SQL Setup
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: savewise-db-secret
type: Opaque
data:
  password: <base64-encoded-password>
---
apiVersion: sql.cnrm.cloud.google.com/v1beta1
kind: SQLInstance
metadata:
  name: savewise-postgres
spec:
  databaseVersion: POSTGRES_13
  region: us-central1
  settings:
    tier: db-custom-2-7680
    backupConfiguration:
      enabled: true
      startTime: "03:00"
    ipConfiguration:
      ipv4Enabled: true
      authorizedNetworks:
        - value: "10.0.0.0/8"
```

## 🔧 CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'yarn'
    
    - name: Install dependencies
      run: yarn install
    
    - name: Run tests
      run: yarn test
    
    - name: Run linting
      run: yarn lint

  security-scan:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Run security audit
      run: yarn audit
    
    - name: Container security scan
      uses: aquasecurity/trivy-action@master
      with:
        image-ref: 'savewise/api-gateway:latest'
        format: 'sarif'
        output: 'trivy-results.sarif'
    
    - name: Upload Trivy scan results
      uses: github/codeql-action/upload-sarif@v2
      with:
        sarif_file: 'trivy-results.sarif'

  deploy-staging:
    needs: [test, security-scan]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
    
    - name: Login to ECR
      id: login-ecr
      uses: aws-actions/amazon-ecr-login@v1
    
    - name: Build and push Docker images
      env:
        ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
        ECR_REPOSITORY: savewise
        IMAGE_TAG: ${{ github.sha }}
      run: |
        docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:api-gateway-$IMAGE_TAG -f infrastructure/docker/Dockerfile.api-gateway .
        docker push $ECR_REGISTRY/$ECR_REPOSITORY:api-gateway-$IMAGE_TAG
    
    - name: Update kubeconfig
      run: aws eks update-kubeconfig --name savewise-staging
    
    - name: Deploy to staging
      run: |
        kubectl set image deployment/api-gateway api-gateway=$ECR_REGISTRY/$ECR_REPOSITORY:api-gateway-$IMAGE_TAG
        kubectl rollout status deployment/api-gateway

  deploy-production:
    needs: [test, security-scan]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
    
    - name: Run deployment scripts
      run: |
        ./scripts/deploy-production.sh
```

## 🔍 Monitoring & Observability

### Prometheus Configuration
```yaml
# infrastructure/kubernetes/monitoring/prometheus-config.yml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    
    scrape_configs:
    - job_name: 'savewise-services'
      kubernetes_sd_configs:
      - role: endpoints
        namespaces:
          names:
          - savewise
      relabel_configs:
      - source_labels: [__meta_kubernetes_service_name]
        action: keep
        regex: savewise.*-service
      - source_labels: [__meta_kubernetes_endpoint_port_name]
        action: keep
        regex: metrics
    
    - job_name: 'api-gateway'
      static_configs:
      - targets: ['api-gateway-service:3000']
      metrics_path: /metrics
```

### Grafana Dashboard
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: grafana-dashboards
data:
  savewise-overview.json: |
    {
      "dashboard": {
        "title": "SaveWise Overview",
        "panels": [
          {
            "title": "API Gateway Requests",
            "type": "graph",
            "targets": [
              {
                "expr": "rate(http_requests_total{service=\"api-gateway\"}[5m])"
              }
            ]
          }
        ]
      }
    }
```

### Alerting Rules
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: alert-rules
data:
  alerts.yml: |
    groups:
    - name: savewise-alerts
      rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High error rate detected"
      
      - alert: DatabaseConnectionHigh
        expr: database_connections_active > 80
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Database connections running high"
```

## 🔒 Security Deployment

### SSL/TLS Configuration
```nginx
# infrastructure/nginx/ssl.conf
server {
    listen 443 ssl http2;
    server_name api.savewise.com;
    
    ssl_certificate /etc/ssl/certs/savewise.crt;
    ssl_certificate_key /etc/ssl/private/savewise.key;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;
    
    location / {
        proxy_pass http://api-gateway;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Security Headers
```javascript
// Express.js security middleware
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
}));
```

## 📊 Performance Optimization

### Caching Strategy
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: redis-config
data:
  redis.conf: |
    maxmemory 256mb
    maxmemory-policy allkeys-lru
    save 900 1
    save 300 10
    save 60 10000
```

### Database Optimization
```sql
-- PostgreSQL optimization settings
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET wal_buffers = '16MB';
ALTER SYSTEM SET default_statistics_target = 100;
ALTER SYSTEM SET random_page_cost = 1.1;
ALTER SYSTEM SET effective_io_concurrency = 200;
SELECT pg_reload_conf();
```

## 🧪 Health Checks

### Kubernetes Health Checks
```yaml
livenessProbe:
  httpGet:
    path: /health/live
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3

readinessProbe:
  httpGet:
    path: /health/ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 3
```

### Application Health Endpoints
```typescript
// Express.js health check implementation
app.get('/health/live', (req, res) => {
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/health/ready', async (req, res) => {
  try {
    // Check database connection
    await db.query('SELECT 1');
    
    // Check Redis connection
    await redis.ping();
    
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'ok',
        redis: 'ok',
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
      error: error.message,
    });
  }
});
```

## 🚨 Rollback Procedures

### Kubernetes Rollback
```bash
# Rollback deployment
kubectl rollout undo deployment/api-gateway

# Rollback to specific revision
kubectl rollout undo deployment/api-gateway --to-revision=2

# Check rollout history
kubectl rollout history deployment/api-gateway
```

### Database Rollback
```bash
# Run database migration rollback
kubectl run migration-rollback -it --rm \
  --image=savewise/api-gateway:latest \
  --command -- yarn db:rollback
```

## 📞 Support & Troubleshooting

### Common Issues
1. **Pod CrashLooping**: Check logs with `kubectl logs <pod-name>`
2. **Database Connection**: Verify secrets and network policies
3. **High Memory Usage**: Scale horizontally or increase resources
4. **Slow Performance**: Check database indexes and query performance

### Support Contacts
- **DevOps Team**: devops@savewise.com
- **Emergency**: +1-555-DEPLOY
- **Documentation**: https://docs.savewise.com

---

*This deployment guide is updated regularly to reflect infrastructure changes and best practices.*
