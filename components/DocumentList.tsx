import DocumentCard from "./DocumentCard";

export default function DocumentList() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <DocumentCard title="Document 1" description="This is the first document." />
            <DocumentCard title="Document 2" description="This is the second document." />
            <DocumentCard title="Document 3" description="This is the third document." />
        </div>
    );
}
