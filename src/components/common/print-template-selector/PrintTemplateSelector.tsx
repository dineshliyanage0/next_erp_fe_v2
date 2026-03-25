import { UseDisclosureProps } from "@/components/hooks/useDisclosure"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { COMMON } from "@/consts/methods.consts"
import { COMMON_TAG } from "@/consts/tag.consts"
import { printPDF } from "@/utils/utils"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFormik } from "formik"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { LoaderIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import * as Yup from "yup"
import FormDropDown from "../form-components/FormDropDown"
import { toast } from "sonner"

const PrintTemplateSelector = ({ disclosure, type }: { disclosure: UseDisclosureProps, type: string }) => {
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const swrKey = useSwrKey(COMMON_TAG.PRINT_TEMPLATE_SELECTOR, [type])
    const { data: _data, isLoading } = useFrappeGetCall(COMMON.GET_PRINT_TEMPLATES, { type }, swrKey, { revalidateIfStale: true })
    const { id } = useParams()

    const data = get(_data, 'message', {})
    let title = get(data, 'title', 'Choose Print Template')
    let subTitle = get(data, 'sub_title', 'Choose a print template to generate print')
    const templates = get(data, 'templates', [])
    const defaltValue = get(data, 'default_value', "")
    const mainMethod = get(data, 'method', "")
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    title = title || 'Choose Print Template'
    subTitle = subTitle || 'Choose a print template to generate print'

    const onPrint = (item: any) => {
        let method = null

        if (mainMethod) method = mainMethod
        if (get(item, 'template_meta.method')) method = get(item, 'template_meta.method')

        if (!method) {
            toast.error("Method not found")
            return
        }

        printPDF({
            data: { id, template: get(item, 'template') },
            disclosure,
            setLoading: setIsPrinting,
            successMsg: "Print generated successfully",
            url: `${url}/api/method/${method}`
        })
    }

    const options = templates.map((item: any) => (
        {
            "label": item?.label,
            "value": item?.template,
            "method": item?.method
        }
    ))

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            template: Yup.string().required("Template is required")
        }),
        onSubmit: onPrint
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.setFieldValue('template', defaltValue)
            return
        }

        formik.resetForm();

    }, [disclosure.isOpen, defaltValue])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        {subTitle}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">

                    <FormDropDown
                        isRequired
                        label="Template"
                        formik={formik}
                        name="template"
                        options={options}
                    />
                </div>
                <DialogFooter className="gap-2">
                    <Button disabled={isLoading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={isLoading || isPrinting} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {isLoading || isPrinting && <LoaderIcon className="animate-spin" />}
                        Process
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );

}

export default PrintTemplateSelector