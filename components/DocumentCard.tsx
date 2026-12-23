export default function DocumentCard({ title, description }: { title: string; description: string }) {
    return (
        <div className="bg-gray-700 text-white p-4 rounded shadow-md">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-gray-300">{description}</p>
        </div>
    );
}