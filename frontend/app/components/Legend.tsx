const items = [
    { label: 'Available', color: 'bg-green-600' },
    { label: 'On Hold', color: 'bg-yellow-400' },
    { label: 'Booked', color: 'bg-red-500' },
    { label: 'Selected', color: 'bg-blue-600' },
];

export default function Legend() {
    return (
        <div className="mb-6 flex flex-wrap gap-4 text-sm">
            {items.map((item) => (
                <span key={item.label} className="flex items-center gap-2">
                    <span className={`h-4 w-4 rounded ${item.color}`} /> {item.label}
                </span>
            ))}
        </div>
    );
}