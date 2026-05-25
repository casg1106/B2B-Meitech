export default function EventBanner({ event }) {
    if (!event) return null;

    return (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                <div className="flex items-center justify-between flex-wrap">
                    <div className="flex items-center space-x-3">
                        <span className="text-xl">🎯</span>
                        <div>
                            <p className="text-sm font-medium">
                                {event.name}
                            </p>
                            <p className="text-xs text-blue-100">
                                {event.location} • {new Date(event.startDate).toLocaleDateString("es-MX")} - {new Date(event.endDate).toLocaleDateString("es-MX")}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

