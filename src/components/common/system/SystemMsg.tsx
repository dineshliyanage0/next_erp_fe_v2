import { useFrappeGetCall } from "frappe-react-hooks"

export const SystemMsg = () => {
    const { data, isLoading } = useFrappeGetCall(
        "shadcn.api.settings.system_message",
        {},
        "SHADCN_SYSTEM_MESSAGE",
        {
            refreshInterval: 600000
        }
    )

    if (isLoading) return null

    const enabled = data?.message?.enabled || false
    const message = data?.message?.message || ""

    if (!enabled || !message) return null

    return (
        <div className="bg-red-500 px-2 py-1">
            <p className="text-white text-[11]">
                {message}
            </p>
        </div>
    )
}

SystemMsg.displayName = "SystemMsg";
(SystemMsg as any).version = "1.0.1";