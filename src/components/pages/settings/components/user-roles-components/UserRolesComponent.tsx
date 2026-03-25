import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@radix-ui/react-label";
interface UserRolesComponentProps {
    user: any;
    values: Record<string, boolean>;
    onRoleChange: (userEmail: string, roleName: string, checked: boolean) => void;
}

const UserRolesComponent = ({ user, values, onRoleChange }: UserRolesComponentProps) => {
    const handleCheckboxChange = (roleName: string, checked: boolean | 'indeterminate') => {
        const booleanValue = checked === true;
        onRoleChange(user.email, roleName, booleanValue);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <p className="font-semibold">
                    {user?.full_name} ({user?.email})
                </p>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(values).map(([roleName, checked]) => (
                    <div key={`${user.email}-${roleName}`} className="flex items-center space-x-2">
                        <Checkbox
                            id={`${user.email}-${roleName}`}
                            checked={Boolean(checked)}
                            disabled={roleName === 'FSMS - Owner'}
                            onCheckedChange={(checkedValue) => {
                                handleCheckboxChange(roleName, checkedValue);
                            }}
                        />
                        <Label
                            htmlFor={`${user.email}-${roleName}`}
                            className={`text-sm ${roleName === 'FSMS - Owner' ? 'text-gray-500' : 'cursor-pointer'}`}
                        >
                            {roleName}
                        </Label>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserRolesComponent;