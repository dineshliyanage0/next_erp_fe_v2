import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX";
import useIsLoading from "@/components/hooks/useIsLoading";
import { frappeErrorHandler, stringIsEmpty } from "@/utils/utils";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import * as Yup from "yup";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { CUSTOMER } from "@/consts/methods.consts";
import { yesNoOptions } from "@/consts/schema.consts";
import CreateContactModal from "./CreateContactModal";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { CUSTOMER_TAGS } from "@/consts/tag.consts";

const ContactsTab = ({ id }: any) => {
    const [params, _set] = useSearchParams()
    const contact_name = params.get("contact_name");
    const disclosure = useDisclosure()

    const swrKey: any = useSwrKey(CUSTOMER_TAGS.VIEW_CONTACT, id)

    const { data, isLoading, isValidating } = useFrappeGetCall(CUSTOMER.GET_CONTACTS, { id }, swrKey)
    const { call, loading } = useFrappePostCall(CUSTOMER.UPDATE_CONTACT, { invalidateKeys: [swrKey] })

    const isPageLoading = useIsLoading(isLoading, isValidating, loading)

    const contactData = get(data, "message", [])

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            first_name: Yup.string()
                .trim()
                .required("First name is required"),
            phone: Yup
                .string()
                .matches(/^\d{10}$/, 'Please enter a valid phone number'),
            mobile_no: Yup
                .string()
                .matches(/^\d{10}$/, 'Please enter a valid mobile phone number'),

        }),
        onSubmit: values => {

            toast.promise(call(values), {
                loading: 'Updating...',
                error: (error: Error) => {
                    if (!isEmpty(error)) {
                        return frappeErrorHandler(error);
                    }
                    return "An error occurred";
                },
                success() {
                    return "Contact Updated";
                }
            });
        }
    })

    const formik = formikX.formik;

    useEffect(() => {
        if (contactData.length > 0 && contact_name) {
            const values = contactData.find((item: any) => item.name == contact_name)
            if (values) {
                formik.setValues(values)
            }
        }
    }, [contact_name, contactData.length]);

    useEffect(() => {
        if (!isEmpty(contactData) && contact_name == undefined) {
            const contact = get(contactData, "0", {})
            formikX.formik.setValues(contact)
        }
    }, [JSON.stringify(contactData)])

    const submitForm = () => {
        setTimeout(() => {
            formik.handleSubmit()
        }, 300)
    }

    const contactMarkup = (contactData as any).map((contact: any, index: any) =>
        <ContactCard key={index} contact={contact} selectedContactState={formik} />);

    const tupleCardConfig = {
        salutation: {
            formikX,
            name: "salutation",
            type: "dropdown",
            options: salutation,
            onSave: submitForm
        } as EditableTupleCardLineDropdownProps,
        first_name: {
            formikX,
            name: "first_name",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        middle_name: {
            formikX,
            name: "middle_name",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        last_name: {
            formikX,
            name: "last_name",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        designation: {
            formikX,
            name: "designation",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        gender: {
            formikX,
            name: "gender",
            type: "dropdown",
            options: genders,
            onSave: submitForm
        } as EditableTupleCardLineDropdownProps,
        phone: {
            formikX,
            name: "phone",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        mobile_no: {
            formikX,
            name: "mobile_no",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        email_id: {
            formikX,
            name: "email_id",
            type: "input",
            onSave: submitForm
        } as EditableTupleCardLineTextProps,
        is_primary_contact: {
            formikX,
            name: "is_primary_contact",
            type: "dropdown",
            options: yesNoOptions,
            onSave: submitForm
        } as EditableTupleCardLineDropdownProps,
        is_billing_contact: {
            formikX,
            name: "is_billing_contact",
            type: "dropdown",
            options: yesNoOptions,
            onSave: submitForm
        } as EditableTupleCardLineDropdownProps,
        custom_is_email_contact: {
            formikX,
            name: "custom_is_email_contact",
            type: "dropdown",
            options: yesNoOptions,
            onSave: submitForm
        } as EditableTupleCardLineDropdownProps,
        custom_is_sms_contact: {
            formikX,
            name: "custom_is_sms_contact",
            type: "dropdown",
            options: yesNoOptions,
            onSave: submitForm
        } as EditableTupleCardLineDropdownProps,
    }

    return (
        <>
            <CreateContactModal disclosure={disclosure} id={id} />
            <div className="md:flex md:space-x-3 mt-2">
                <div className="w-full md:basis-1/3">
                    <div className="bg-white p-3 rounded-lg drop-shadow-sm border w-full">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold">
                                Contacts ({contactData.length})</p>
                            <Button onClick={disclosure.onOpen} variant={"default"} className="h-6" size={"sm"}>New
                                Contact</Button>
                        </div>
                        <div
                            className="flex my-3 flex-col gap-3 -[calc(100vh-40vh)] md:h-[calc(100vh-285px)] overflow-y-auto">
                            {
                                isPageLoading ?
                                    <LoaderIcon className="animate-spin mx-auto mt-3" /> : (isEmpty(contactData)) ?
                                        <p className="text-muted-foreground mt-4 text-center">
                                            No Contacts Found
                                        </p> : contactMarkup
                            }
                        </div>
                    </div>
                </div>
                <div className="w-full mt-3 md:mt-0">
                    {(!isEmpty(contactData)) && (
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
                            <div className="col-span-3">
                                <TupleCard title="Contact Information" isLoading={isPageLoading}>
                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.salutation}
                                        title="Salutation"
                                        value={stringIsEmpty(get(formik.values, 'salutation'))}
                                    />

                                    <TupleCardLine
                                        title="Full Name"
                                        value={stringIsEmpty(get(formik.values, "full_name"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.first_name}
                                        title="First Name"
                                        value={stringIsEmpty(get(formik.values, "first_name", "N/A"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.middle_name}
                                        title="Middle Name"
                                        value={stringIsEmpty(get(formik.values, "middle_name", "N/A"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.last_name}
                                        title="Last Name"
                                        value={stringIsEmpty(get(formik.values, "last_name"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.designation}
                                        title="Designation"
                                        value={stringIsEmpty(get(formik.values, "designation"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.gender}
                                        title="Gender"
                                        value={stringIsEmpty(get(formik.values, "gender"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.phone}
                                        title="Phone"
                                        value={stringIsEmpty(get(formik.values, "phone"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.mobile_no}
                                        title="Mobile Phone"
                                        value={stringIsEmpty(get(formik.values, "mobile_no"))}
                                    />

                                    <TupleCardLine
                                        editableConfig={tupleCardConfig.email_id}
                                        title="Email"
                                        value={stringIsEmpty(get(formik.values, "email_id"))}
                                    />

                                    <TupleCardLine
                                        type="badge"
                                        colorSchema={get(trueFalseColorMapper, get(formik.values, "is_primary_contact"))}
                                        editableConfig={tupleCardConfig.is_primary_contact}
                                        title="Primary Contact"
                                        value={get(trueFalseTypoMapper, get(formik.values, "is_primary_contact"))}
                                    />

                                    <TupleCardLine
                                        type="badge"
                                        colorSchema={get(trueFalseColorMapper, get(formik.values, "is_billing_contact"))}
                                        editableConfig={tupleCardConfig.is_billing_contact}
                                        title="Billing Contact"
                                        value={get(trueFalseTypoMapper, get(formik.values, "is_billing_contact"))}
                                    />

                                    <TupleCardLine
                                        type="badge"
                                        colorSchema={get(trueFalseColorMapper, get(formik.values, "custom_is_email_contact"))}
                                        editableConfig={tupleCardConfig.custom_is_email_contact}
                                        title="Email Contact"
                                        value={get(trueFalseTypoMapper, get(formik.values, "custom_is_email_contact"))}
                                    />

                                    <TupleCardLine
                                        type="badge"
                                        colorSchema={get(trueFalseColorMapper, get(formik.values, "custom_is_sms_contact"))}
                                        editableConfig={tupleCardConfig.custom_is_sms_contact}
                                        title="SMS Contact"
                                        value={get(trueFalseTypoMapper, get(formik.values, "custom_is_sms_contact"))}
                                    />
                                </TupleCard>
                            </div>

                        </div>
                    )}
                </div >
            </div >
        </>
    )
}

export default ContactsTab

export const ContactCard = ({ contact, selectedContactState }: {
    contact: any,
    selectedContactState: any
}) => {
    const [_params, set] = useSearchParams()

    const onSelectHandler = () => {
        selectedContactState.setValues(contact)
        set(params => {
            params.set("contact_name", contact.name.toString())
            return params
        })
    }

    const isPrimary = Boolean(get(contact, "is_primary_contact"))
    const isBilling = Boolean(get(contact, 'is_billing_contact'))
    const isSMS = Boolean(get(contact, 'custom_is_sms_contact'))
    const isEmail = Boolean(get(contact, 'custom_is_email_contact'))

    return (
        <Card onClick={onSelectHandler}
            className={clsx("cursor-pointer", (contact.name == selectedContactState.values.name) && "bg-gray-100")}>
            <CardHeader className="p-3 flex flex-row items-center justify-between relative">
                <CardTitle> {contact.full_name}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-8 p-3">
                <div className="flex items-center gap-4">
                    <div className="grid gap-1">
                        {isPrimary && <p className="text-sm italic text-green-800">
                            Primary Contact
                        </p>}
                        {isBilling && <p className="text-sm italic text-green-800">
                            Billing Contact
                        </p>}
                        {isSMS && <p className="text-sm italic text-green-800">
                            SMS Contact
                        </p>}
                        {isEmail && <p className="text-sm italic text-green-800">
                            Email Contact
                        </p>}
                        {contact?.email_id && <p className="text-sm text-muted-foreground">
                            {contact.email_id}
                        </p>}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

const salutation = [
    { "label": "Miss", "value": "Miss" },
    { "label": "Madam", "value": "Madam" },
    { "label": "Mrs", "value": "Mrs" },
    { "label": "Ms", "value": "Ms" },
    { "label": "Mr", "value": "Mr" },
    { "label": "Dr", "value": "Dr" }
]

const genders = [
    { "label": "Female", "value": "Female" },
    { "label": "Male", "value": "Male" },
    { "label": "Other", "value": "Other" },
]

const trueFalseColorMapper: any = {
    0: "red",
    1: "green"
}

const trueFalseTypoMapper: any = {
    0: "No",
    1: "Yes"
}
