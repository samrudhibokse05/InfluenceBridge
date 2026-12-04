import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BUSINESS_PROFILE,
  INITIAL_CAMPAIGNS,
  INITIAL_CREATORS,
  INITIAL_DIRECTORY_USERS,
  INITIAL_REQUESTS,
  INITIAL_VERIFICATION_QUEUE,
} from '../../src/data/initialData';

export interface BackendUser {
  id: string;
  role: 'business' | 'influencer' | 'admin';
  email: string;
  fullName: string;
  passwordHash: string;
  profileId?: string;
  verified: boolean;
  status: 'Active' | 'Suspended' | 'Pending';
}

export interface DatabaseState {
  users: BackendUser[];
  businessProfile: typeof INITIAL_BUSINESS_PROFILE;
  creators: typeof INITIAL_CREATORS;
  campaigns: typeof INITIAL_CAMPAIGNS;
  requests: typeof INITIAL_REQUESTS;
  verificationQueue: typeof INITIAL_VERIFICATION_QUEUE;
  directoryUsers: typeof INITIAL_DIRECTORY_USERS;
  auditLogs: typeof INITIAL_AUDIT_LOGS;
}

function seed(): DatabaseState {
  const passwordHash = bcrypt.hashSync(process.env.DEMO_PASSWORD || 'Password123!', 10);
  return {
    users: [
      { id: 'usr-business', role: 'business', email: 'meera@kalaaribotanicals.in', fullName: 'Meera Krishnan', passwordHash, profileId: 'biz-kalaari', verified: true, status: 'Active' },
      { id: 'usr-influencer', role: 'influencer', email: 'ananya.verma@creatorhub.in', fullName: 'Ananya Verma', passwordHash, profileId: 'cr-ananya', verified: true, status: 'Active' },
      { id: 'usr-admin', role: 'admin', email: 'raghav@influencebridge.in', fullName: 'Raghavendra Rao', passwordHash, verified: true, status: 'Active' },
    ],
    businessProfile: structuredClone(INITIAL_BUSINESS_PROFILE),
    creators: structuredClone(INITIAL_CREATORS),
    campaigns: structuredClone(INITIAL_CAMPAIGNS),
    requests: structuredClone(INITIAL_REQUESTS),
    verificationQueue: structuredClone(INITIAL_VERIFICATION_QUEUE),
    directoryUsers: structuredClone(INITIAL_DIRECTORY_USERS),
    auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
  };
}

export class JsonStore {
  private state: DatabaseState;
  private dbPath: string;

  constructor() {
    this.dbPath = path.resolve(process.env.DB_PATH || path.join(process.cwd(), 'server/data/db.json'));
    const dbPath = this.dbPath;
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    if (fs.existsSync(dbPath)) {
      this.state = JSON.parse(fs.readFileSync(dbPath, 'utf8')) as DatabaseState;
    } else {
      this.state = seed();
      this.persist();
    }
  }

  get(): DatabaseState {
    return this.state;
  }

  persist(): void {
    const dbPath = this.dbPath;
    const tempPath = `${dbPath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tempPath, dbPath);
  }

  update(mutator: (state: DatabaseState) => void): DatabaseState {
    mutator(this.state);
    this.persist();
    return this.state;
  }
}
