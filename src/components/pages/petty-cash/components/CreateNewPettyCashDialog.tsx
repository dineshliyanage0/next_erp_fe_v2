import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import {UseDisclosureProps} from "@/components/hooks/useDisclosure";
import {Button} from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import {COMMON, PETTY_CASH, SHIFT} from "@/consts/methods.consts";
import {PETTY_CASH_TAGS} from "@/consts/tag.consts";
import {customeJsonParser, formikValueSetter} from "@/utils/utils";
import {useFormik} from "formik";
import {useFrappeGetCall, useFrappePostCall} from "frappe-react-hooks";
import {LoaderIcon} from "lucide-react";
import {useEffect} from "react";
import {useNavigate} from "react-router-dom";
import * as Yup from "yup";
import {get} from "lodash";
import {toast} from "sonner";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";

const CreateNewPettyCashDialog = ({disclosure, base}: { disclosure: UseDisclosureProps, base?: NewPettyCashBase }) => {
    let isSelectPumper: boolean
    let isSelectOtherPurpose: boolean
    const navigate = useNavigate()

    const {call, loading} = useFrappePostCall(PETTY_CASH.CREATE, {
        invalidateKeys: [PETTY_CASH_TAGS.LIST]
    });
    const {data: openShift} = useFrappeGetCall(SHIFT.GET_OPEN_SHIFT, {}, "invoice-shift-search", {revalidateIfStale: true})

    useEffect(() => {
        if (base) {
            const baseObj = base.build() as any
            formikValueSetter(formik, baseObj)
        }
    }, [base])

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    useEffect(() => {
        if (openShift) {
            formik.setFieldValue("shift", get(openShift, ["message", 0, "value"]))
        }
    }, [openShift])

    const create = (values: any) => {
        let modifiedValue = structuredClone(values)

        if (!isSelectPumper && values.pumper) {
            delete modifiedValue.pumper
        }

        if (!isSelectOtherPurpose && values.note) {
            delete modifiedValue.note
        }

        toast.promise(call({payload: values}), {
            loading: 'Saving...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage, '')
                return message?.message || error.message || "An error occurred";
            },
            success(response) {
                navigate(`${get(response, 'message.name')}`, {replace: true})
                return "Petty cash been created successfully.";
            },
            finally() {
                return
            },
        });
    }

    const formik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            shift: Yup.string().required("Shift is required"),
            type: Yup.string().required("Type is required"),
            amount: Yup.number().typeError('Please enter a valid number')
                .positive('Number must be greater than zero')
                .required("Amount is required"),
            pumper: Yup.string().test(
                'pumper-required-if-type-pumper',
                'Pumper is required if type is Pumper',
                function (value: any) {
                    return this.parent.type ? this.parent.type !== 'Pumper' || (value && value.trim() !== '') : true;
                }
            ),
            purpose: Yup.string().required("Purpose is required"),
            note: Yup.string().test(
                'note-required-if-purpose-other',
                'Note is required if purpose is other',
                function (value: any) {
                    return this.parent?.purpose_meta ? this.parent.purpose_meta.label.toLowerCase() !== 'other' || (value && value.trim() !== '') : true;
                }
            ),
        }),
        onSubmit: create
    })

    isSelectPumper = formik.values?.type === 'Pumper'
    isSelectOtherPurpose = formik.values?.purpose_meta ? formik.values.purpose_meta.label.toLowerCase() === 'other' : false

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>New Petty Cash</DialogTitle>
                    <DialogDescription>
                        Create new petty cash in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
                    <FormDropDown name="shift" label="Shift" isRequired formik={formik}
                                  options={get(openShift, "message", [])}/>
                    <FormDropDown name="type" label="Type" isRequired formik={formik}
                                  options={typeOptions}/>
                    {
                        isSelectPumper && (
                            <FormSearchableDropdown label="Pumper" name="pumper" isRequired={isSelectPumper}
                                                    formik={formik} method={SHIFT.SEARCH_PUMPER} methodBody={{}}
                                                    swrConfig={{revalidateIfStale: true}}/>
                        )
                    }
                    <FormSearchableDropdown name="purpose" label="Purpose" isRequired formik={formik}
                                            swrConfig={{revalidateIfStale: true}} method={COMMON.SEARCH} methodBody={{
                        "doctype": "Petty Cash Expense Purpose",
                        "searchfield": "title"
                    }}/>
                    {
                        isSelectOtherPurpose && (
                            <FormTextArea formik={formik} name="note" label="Note" isRequired={isSelectOtherPurpose}/>
                        )
                    }
                    <FormInput formik={formik} name="amount" label="Amount" isRequired type="number"/>
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                            type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin"/>}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default CreateNewPettyCashDialog;

const typeOptions = [
    {
        label: "Pumper",
        value: "Pumper"
    },
    {
        label: "Flot",
        value: "Flot"
    }
]