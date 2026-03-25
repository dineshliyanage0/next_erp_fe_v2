interface LinkCardProps {
    title?: string
    children: React.ReactNode
}

export const LinkCard = ({ title, children }: LinkCardProps) => {
    return (
        <div className="p-3 bg-white rounded-lg drop-shadow-sm border">
            {title && <p className="font-bold">{title}</p>}

            <ul className="my-2">
                {children}
            </ul>
        </div>
    )
}

LinkCard.displayName = "LinkCard";
(LinkCard as any).version = "1.0.0";