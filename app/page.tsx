import { MongoClient } from 'mongodb';
import { addProject, deleteProject, toggleProjectStatus } from './actions';

async function getProjects() {
    const uri = process.env.DATABASE_URL || "";
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const data = await client.db('portfolioDB').collection('projects').find({}).toArray();
        return data.map(project => ({
            id: project._id.toString(),
            name: project.name,
            tech: project.tech,
            status: project.status,
        }));
    } catch (error) {
        console.error('Error fetching project data:', error);
        return [];
    } finally {
        await client.close();
    }
}

export default async function Home() {
    const projects = await getProjects();
    return (
        <div className='bg-gray-900 text-white min-h-screen'>
            <header className="p-6 flex justify-between items-center border-b border-gray-700">
                <h1 className="text-2xl font-bold tracking-wider text-blue-500">Workspace.io</h1>
            </header>
            <main className="max-w-4xl mx-auto text-center mt-20 px-4">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-extrabold mb-4">Project Dashboard</h2>
                    <h2 className="text-5xl font-extrabold mb-6 leading-tight">
                        Building Something <span className="text-blue-500">Incredible</span>
                    </h2>
                    <p className='text-lg text-gray-400 max-w-2xl mx-auto mb-8'>
                        The development server is live. Next up: database integration, API routes, and schema modeling.
                    </p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    {projects.map((project) => (
                        <div key={project.id} className='p-4 border border-slate-700 m-2 rounded bg-slate-800'>
                            <h2 className='text-xl font-semibold'>{project.name}</h2>
                            <p className="text-sm text-gray-400">Tech: {project.tech} | Status: {project.status}</p>
                            <div className="flex justify-between mt-4">
                                <button 
                                    onClick={() => toggleProjectStatus(project.id, project.status)} 
                                    className="px-4 py-2 rounded-md bg-yellow-600 font-semibold hover:bg-yellow-700 transition"
                                >
                                    Toggle Status
                                </button>
                                <button 
                                    onClick={() => deleteProject(project.id)} 
                                    className="px-4 py-2 rounded-md bg-red-600 font-semibold hover:bg-red-700 transition"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 mb-8 text-left max-w-xl mx-auto">
                  <h3 className="text-xl font-bold mb-4 text-blue-500">Add New Project</h3>
                  <form action={addProject} className="flex flex-col gap-4">
                    <input type="text" name="name" placeholder="Project Name" required className="p-2.5 rounded bg-gray-900 border border-gray-700 text-white text-sm focus:outline-none focus:border-blue-500" />
                    <input type="text" name="tech" placeholder="Tech Stack" required className="p-2.5 rounded bg-gray-900 border border-gray-700 text-white text-sm focus:outline-none focus:border-blue-500" />
                    <select name="status" required className="p-2.5 rounded bg-gray-900 border border-gray-700 text-white text-sm focus:outline-none focus:border-blue-500" >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button type="submit" className="px-6 py-3 rounded-md bg-blue-600 font-semibold hover:bg-blue-700 transition">Submit Project</button>
                  </form>
                </div>
                <div className="flex justify-center gap-4 mt-8">
                    <button className="px-6 py-3 rounded-md bg-blue-600 font-semibold hover:bg-blue-700 transition">Get Started</button>
                    <button className="px-6 py-3 rounded-md bg-gray-600 font-semibold hover:bg-gray-700 transition">Learn More</button>
                </div>
            </main>
        </div>
    );
}