import useDisclosure from "@/components/hooks/useDisclosure"
import { Avatar, AvatarImage, } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { USER } from "@/consts/methods.consts.ts"
import { useFrappeAuth, useFrappeGetCall } from "frappe-react-hooks"
import _, { get } from "lodash"
import { NavigateFunction, useNavigate } from "react-router-dom"
import { ChangeCompanyDialog } from "./ChangeCompanyDialog"
import OrgInformation from "./OrgInformation"
import { useLocalStorage } from "@uidotdev/usehooks"
import {  Goal, MonitorUp } from "lucide-react"

export function UserNav() {
    const disclosure = useDisclosure();
    const navigate: NavigateFunction = useNavigate();
    const [storeValue] = useLocalStorage('organization_details', '')

    const { logout } = useFrappeAuth({}, { realtimeUserValidation: true });
    const { data } = useFrappeGetCall(USER.GET)

    const isPowerUser: boolean = get(data, 'message.interchangeable_companies', []).length > 0
    const organization = get(storeValue, 'title', 'N/A')
    const company = get(data, "message.company", "N/A")

    const onLogout = () => {
        logout().then(() => {
            navigate("/", { replace: true });
            setTimeout(() => {
                if (window) {
                    window.location.reload();
                }
            }, 100)
        });
    }

    const showChangeCompanyDialog = () => {
        if (isPowerUser) {
            disclosure.onOpen()
        }
    }

    return (
        <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative">
                <Goal className="h-5 w-5" onClick={() => navigate("/app/changelog")} />
            </Button>
            <Button variant="ghost" size="icon" className="relative">
                <MonitorUp className="h-5 w-5" onClick={() => window.open('https://remotedesktop.google.com/support', '_blank')} />
            </Button>
            <div className={"rounded bg-green-200 p-1 px-2"}>
                <p className="text-xs select-none drop-shadow-md">{organization}</p>
                <p className="text-[9px] select-none text-gray-800 drop-shadow-md">&nbsp;</p>
            </div>

            <div onClick={showChangeCompanyDialog}>
                <OrgInformation powerUser={isPowerUser} />
            </div>

            <ChangeCompanyDialog disclosure={disclosure} />

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-ful">
                        <Avatar className="h-9 w-9">
                            <AvatarImage
                                src={`https://ui-avatars.com/api/?name=${_.get(data, ['message', 'user'], 'N/A')}&background=${'AFECEF'}`}
                                alt="@shadcn" />
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">{_.get(data, ['message', 'user'], 'N/A')}</p>
                            <p className="text-xs leading-none text-muted-foreground">
                                {_.get(data, ['message', 'user_type'], 'N/A')}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                    {/*<DropdownMenuSeparator/>*/}
                    {/*<DropdownMenuGroup>*/}
                    {/*    <DropdownMenuItem>*/}
                    {/*        Profile*/}
                    {/*        <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>*/}
                    {/*    </DropdownMenuItem>*/}
                    {/*    <DropdownMenuItem>*/}
                    {/*        Billing*/}
                    {/*        <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>*/}
                    {/*    </DropdownMenuItem>*/}
                    {/*    <DropdownMenuItem>*/}
                    {/*        Settings*/}
                    {/*        <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>*/}
                    {/*    </DropdownMenuItem>*/}
                    {/*    <DropdownMenuItem>New Team</DropdownMenuItem>*/}
                    {/*</DropdownMenuGroup>*/}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onLogout}
                    >
                        Log out
                        <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
