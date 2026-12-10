export type DesignationLevel =
  | 'Junior'
  | 'Mid-Level'
  | 'Senior'
  | 'Team Leader'
  | 'Manager'
  | 'Head';

export type DesignationStatus = 'Active' | 'Inactive';

export interface DesignationEmployee {
  id: string;
  name: string;
  email: string;
  phone: string;
  joiningDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
}

export interface DesignationItem {
  id: string;
  code: string;
  name: string;
  companyName: string;
  branchName: string;
  departmentName: string;
  level: DesignationLevel;
  description: string;
  totalEmployees: number;
  status: DesignationStatus;
  createdAt: string;
  employees: DesignationEmployee[];
}

export interface CompanyStructure {
  id: string;
  name: string;
  branches: {
    id: string;
    name: string;
    departments: {
      id: string;
      name: string;
    }[];
  }[];
}
