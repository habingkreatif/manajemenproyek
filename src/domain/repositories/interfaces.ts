import { Project } from "../models/project";
import { InventoryItem } from "../models/inventory";
import { User } from "../models/user";

export interface IProjectRepository {
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
  createProject(project: Project): Promise<void>;
  updateProject(id: string, project: Partial<Project>): Promise<void>;
  deleteProject(id: string): Promise<void>;
}

export interface IInventoryRepository {
  getInventory(): Promise<InventoryItem[]>;
  getItem(id: string): Promise<InventoryItem | null>;
  createItem(item: InventoryItem): Promise<void>;
  updateItem(id: string, item: Partial<InventoryItem>): Promise<void>;
  deleteItem(id: string): Promise<void>;
}

export interface IAuthRepository {
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}

import { Transaction } from "@/domain/models/transaction";

export interface ITransactionRepository {
  getTransactions(): Promise<Transaction[]>;
  createTransaction(transaction: Transaction): Promise<void>;
  updateTransaction(id: string, transaction: Partial<Transaction>): Promise<void>;
  deleteTransaction(id: string): Promise<void>;
  getStats(): Promise<{ income: number; expense: number; netProfit: number }>;
}

import { Director } from "@/domain/models/director";

export interface IDirectorRepository {
  getDirectors(): Promise<Director[]>;
  createDirector(director: Director): Promise<void>;
  updateDirector(id: string, director: Partial<Director>): Promise<void>;
  deleteDirector(id: string): Promise<void>;
}
