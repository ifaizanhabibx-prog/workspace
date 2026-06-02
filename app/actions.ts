'use server';

import { MongoClient, ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';

export async function addProject(formData: FormData) {
    const name = formData.get('name') as string;
    const tech = formData.get('tech') as string;
    const status = formData.get('status') as string;

    if (!name || !tech || !status) return;

    const uri = process.env.DATABASE_URL || "";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const database = client.db('portfolioDB');
        const collection = database.collection('projects');

        await collection.insertOne({ name, tech, status, createAt: new Date() });

        // This instantly updates the dashboard layout without a page reload!
        revalidatePath('/');
    } catch (error) {
        console.error('Failed to add project:', error);
    } finally {
        await client.close();
    }
}
export async function deleteProject(id: string) {
    const uri = process.env.DATABASE_URL || "";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const database = client.db('portfolioDB');
        const collection = database.collection('projects'); 

        await collection.deleteOne({ _id: new ObjectId(id) });
        revalidatePath('/');
    } catch (error) {
        console.error("Failed to delete project:", error);
    } finally {
        await client.close();
    }
}

// Toggle project status (Update)
export async function toggleProjectStatus(id: string, currentStatus: string) {
    const uri = process.env.DATABASE_URL || "";
    const client = new MongoClient(uri);    

    // Cycle through statuses: Planned -> In Progress -> Completed -> Planned
    const statusCycle: { [key: string]: string} = {
        'Planned': 'In Progress',
        'In Progress': 'Completed',
        'Completed': 'Planned'
    };

    const nextStatus = statusCycle[currentStatus] || 'Planned';

    try {
        await client.connect();
        const database = client.db('portfolioDB');
        const collection = database.collection('projects');

        await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: nextStatus } }
        )

        revalidatePath('/');
    } catch (error) {
        console.error('Failed to update status', error);
    } finally {
        await client.close();
    }
}