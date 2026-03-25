import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { useHotkeys } from "react-hotkeys-hook";
import useDisclosure, { UseDisclosureProps } from "../hooks/useDisclosure";
import { Button } from "../ui/button";

import AlertDialogModal from "../common/alert-dialog/AlertDialogModal";
import { CustomTable } from "../common/custom-table/CustomTable";
import ConfirmationDialog from "../common/confirmation-dialog/ConfirmationDialog";
import { NumberCard } from "../common/dashboard-elements/number-card/NumberCard";
import { FilterHeader } from "../common/filter-header/FilterHeader";
import FormCheckBox from "../common/form-components/FormCheckBox";
import { useConfirmationDialog } from "../hooks/useConfirmationDialog";
import FormDatePicker from "../common/form-components/FormDatePicker";
import FormDropDown from "../common/form-components/FormDropDown";
import FormInput from "../common/form-components/FormInput";
import FormSearchableDropdown from "../common/form-components/FormSearchableDropdown";
import FormSelect from "../common/form-components/FormSelect";
import FormTextArea from "../common/form-components/FormTextArea";
import { LinkCard } from "../common/link-card/LinkCard";
import { LinkCardLine } from "../common/link-card/LinkCardLine";
import MessageBox from "../common/message-box/MessageBox";
import Modal from "../common/modal/Modal";
import PageHeader from "../common/page-header/PageHeader";
import { Panel } from "../common/panel/Panel";
import TupleCard from "../common/tuple-card/TupleCard";
import TupleCardLine from "../common/tuple-card/TupleCardLine";
import { useCustomTable } from "../hooks/useCustomTable";
import { useFormFieldValidation } from "../hooks/useFormFieldValidation";
import { useFormikX } from "../hooks/useFormikX";
import useIsLoading from "../hooks/useIsLoading";
import { useLoading } from "../hooks/useLoading";
import { useObjChange } from "../hooks/useObjChange";
import { useRequestData } from "../hooks/useRequestData";
import { useTableFilters } from "../hooks/useTableFilters";
import { useTabs } from "../hooks/useTabs";
import { Badge } from "../ui/badge";
import { useTupleCardDirtyDetector } from "../hooks/useTupleCardDirtyDetector";
import { ConfigurableSideBar } from "../common/configurable-sidebar/ConfigurableSideBar";
import { useRoles } from "../hooks/useRoles";
import { LoginWithOtp } from "../common/login-with-otp/LoginWithOtp";
import { PageProvider } from "../common/page-provider/PageProvider";
import { Stepper } from "../common/stepper/Stepper";
import useDisclosureState from "../hooks/useDisclosureState";
import { useSwrKey } from "../hooks/useSwrKey";
import { SystemMsg } from "../common/system/SystemMsg";
import { NotificationPanel } from "../common/notification-panel/NotificationPanel";
import { SocketContainer } from "../common/socket-container/SocketContainer";
import { useSounds } from "../hooks/useSounds";

export const ShadcnVersionProvider = ({ children }: { children: any }) => {
    const disclosure = useDisclosure();

    useHotkeys('shift+v', () => {
        disclosure.setIsOpen(true)
    })

    return (
        <>
            {children}
            <VersionModel disclosure={disclosure} />
        </>
    )
}

const VersionModel = ({ disclosure }: { disclosure: UseDisclosureProps }) => {
    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="sm:max-w-[900px]">
                <DialogHeader>
                    <DialogTitle>DLAD Shadcn (V1.9.0)</DialogTitle>
                    <DialogDescription>
                        View the current version of Shadcn and it's components
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-5">
                    <div>
                        <p className="font-bold mb-1">Components</p>
                        <ul className="border px-3 pt-1 pb-2 rounded-lg h-[40vh] overflow-y-auto">
                            <ComponentLine component={LoginWithOtp} />
                            <ComponentLine component={AlertDialogModal} />
                            <ComponentLine component={ConfirmationDialog} />
                            <ComponentLine component={CustomTable} />
                            <ComponentLine component={NumberCard} />
                            <ComponentLine component={FilterHeader} />
                            <ComponentLine component={FormCheckBox} />
                            <ComponentLine component={FormDatePicker} />
                            <ComponentLine component={FormDropDown} />
                            <ComponentLine component={FormInput} />
                            <ComponentLine component={FormSearchableDropdown} />
                            <ComponentLine component={FormSelect} />
                            <ComponentLine component={FormTextArea} />
                            <ComponentLine component={LinkCard} />
                            <ComponentLine component={LinkCardLine} />
                            <ComponentLine component={MessageBox} />
                            <ComponentLine component={Modal} />
                            <ComponentLine component={PageHeader} />
                            <ComponentLine component={Panel} />
                            <ComponentLine component={TupleCard} />
                            <ComponentLine component={TupleCardLine} />
                            <ComponentLine component={ConfigurableSideBar} />
                            <ComponentLine component={PageProvider} />
                            <ComponentLine component={Stepper} />
                            <ComponentLine component={SystemMsg} />
                            <ComponentLine component={NotificationPanel} />
                            <ComponentLine component={SocketContainer} />
                        </ul>
                    </div>

                    <div>
                        <p className="font-bold mb-1">Hooks</p>
                        <ul className="border px-3 pt-1 pb-2 rounded-lg h-[40vh] overflow-y-auto">
                            <ComponentLine component={useConfirmationDialog} />
                            <ComponentLine component={useCustomTable} />
                            <ComponentLine component={useDisclosure} />
                            <ComponentLine component={useDisclosureState} />
                            <ComponentLine component={useFormFieldValidation} />
                            <ComponentLine component={useFormikX} />
                            <ComponentLine component={useIsLoading} />
                            <ComponentLine component={useLoading} />
                            <ComponentLine component={useObjChange} />
                            <ComponentLine component={useRequestData} />
                            <ComponentLine component={useTableFilters} />
                            <ComponentLine component={useTabs} />
                            <ComponentLine component={useTupleCardDirtyDetector} />
                            <ComponentLine component={useRoles} />
                            <ComponentLine component={useSwrKey} />
                            <ComponentLine component={useSounds} />
                        </ul>
                    </div>

                </div>
                <DialogFooter>
                    <Button onClick={disclosure.onClose} type="submit">OK</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    )
}

const ComponentLine = ({ component }: { component: any }) => {
    return (
        <li className="flex items-center justify-between w-full text-muted-foreground border-b last:border-none py-1 text-sm">
            <p>{component.displayName}</p>
            <Badge>
                {component.version}
            </Badge>
        </li>
    )
}
