/**
 * Run this script to setup the Appwrite database and collections
 * Make sure you have your Appwrite credentials set up first
 */

import { Client, Databases, Collections } from 'appwrite';
import { ID } from 'appwrite';

const client = new Client()
  .setEndpoint(process.env.APPWRITE_API_ENDPOINT || 'https://cloud.appwrite.io/v1')
  .setProject(process.env.APPWRITE_PROJECT_ID || '');

const databases = new Databases(client);

async function setupDatabase() {
  try {
    // Create Database
    console.log('Creating database...');
    const db = await databases.create(ID.unique(), 'monopoly_db');
    console.log('Database created:', db.$id);

    // Create Games Collection
    console.log('Creating games collection...');
    await databases.createCollection(db.$id, ID.unique(), 'games_collection', [
      { key: 'name', type: 'string', required: true },
      { key: 'status', type: 'string', required: true },
      { key: 'createdBy', type: 'string', required: true },
      { key: 'players', type: 'string', array: true, required: true },
      { key: 'currentPlayerIndex', type: 'integer', required: true },
      { key: 'totalTurns', type: 'integer', required: true },
      { key: 'createdAt', type: 'datetime', required: true },
      { key: 'updatedAt', type: 'datetime', required: true },
    ]);

    // Create Players Collection
    console.log('Creating players collection...');
    await databases.createCollection(db.$id, ID.unique(), 'players_collection', [
      { key: 'gameId', type: 'string', required: true },
      { key: 'name', type: 'string', required: true },
      { key: 'color', type: 'string', required: true },
      { key: 'position', type: 'integer', required: true },
      { key: 'money', type: 'integer', required: true },
      { key: 'properties', type: 'string', array: true, required: true },
      { key: 'jailTurns', type: 'integer', required: true },
      { key: 'isActive', type: 'boolean', required: true },
    ]);

    // Create Properties Collection
    console.log('Creating properties collection...');
    await databases.createCollection(db.$id, ID.unique(), 'properties_collection', [
      { key: 'gameId', type: 'string', required: true },
      { key: 'name', type: 'string', required: true },
      { key: 'position', type: 'integer', required: true },
      { key: 'type', type: 'string', required: true },
      { key: 'purchasePrice', type: 'integer', required: true },
      { key: 'owner', type: 'string' },
      { key: 'mortgaged', type: 'boolean', required: true },
      { key: 'houses', type: 'integer', required: true },
      { key: 'hotels', type: 'integer', required: true },
      { key: 'color', type: 'string', required: true },
    ]);

    // Create Transactions Collection
    console.log('Creating transactions collection...');
    await databases.createCollection(db.$id, ID.unique(), 'transactions_collection', [
      { key: 'gameId', type: 'string', required: true },
      { key: 'fromPlayer', type: 'string' },
      { key: 'toPlayer', type: 'string' },
      { key: 'amount', type: 'integer', required: true },
      { key: 'reason', type: 'string', required: true },
      { key: 'propertyId', type: 'string' },
      { key: 'timestamp', type: 'datetime', required: true },
    ]);

    console.log('✅ Database setup completed successfully!');
  } catch (error) {
    console.error('Error setting up database:', error);
  }
}

setupDatabase();