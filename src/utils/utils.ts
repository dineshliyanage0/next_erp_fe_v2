import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import axios from "axios";
import { get, isEmpty, isNumber, toNumber } from "lodash";
import moment from "moment";
import { toast } from "sonner";

export const BADGE_CLASSES: any = {
    'green': 'bg-green-200 text-green-800 hover:bg-green-300',
    'red': 'bg-red-200 text-red-800 hover:bg-red-300',
    'yellow': 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300',
    'blue': 'bg-blue-200 text-blue-800 hover:bg-blue-300',
    'indigo': 'bg-indigo-200 text-indigo-800 hover:bg-indigo-300',
    'purple': 'bg-purple-200 text-purple-800 hover:bg-purple-300',
    'pink': 'bg-pink-200 text-pink-800 hover:bg-pink-300',
    'gray': 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    'black': 'bg-black text-white hover:bg-gray-800',
    'orange': 'bg-orange-200 text-orange-800 hover:bg-orange-300',
}

export const COLOR_SCHEMAS: any = {
    'green': 'bg-green-600 text-white hover:bg-green-700 hover:text-white',
    'red': 'bg-red-600 text-white hover:bg-red-700 hover:text-white',
    'yellow': 'bg-yellow-600 text-white hover:bg-yellow-700 hover:text-white',
    'blue': 'bg-blue-600 text-white hover:bg-blue-700 hover:text-white',
    'indigo': 'bg-indigo-600 text-white hover:bg-indigo-700 hover:text-white',
    'purple': 'bg-purple-600 text-white hover:bg-purple-700 hover:text-white',
    'pink': 'bg-pink-600 text-white hover:bg-pink-700 hover:text-white',
    'gray': 'bg-gray-600 text-white hover:bg-gray-700 hover:text-white',
    'black': 'bg-black text-white hover:bg-gray-700 hover:text-white',
    'orange': 'bg-orange-600 text-white hover:bg-orange-700 hover:text-white',
}

export const STATUS_FLOW_COLORS: any = {
    'green': 'text-green-500',
    'Green': 'text-green-500',
    'red': 'text-red-500',
    'Red': 'text-red-500',
    'yellow': 'text-yellow-500',
    'Yellow': 'text-yellow-500',
    'blue': 'text-blue-500',
    'Blue': 'text-blue-500',
    'indigo': 'text-indigo-500',
    'Indigo': 'text-indigo-500',
    'purple': 'text-purple-500',
    'Purple': 'text-purple-500',
    'pink': 'text-pink-500',
    'Pink': 'text-pink-500',
    'gray': 'text-gray-500',
    'Gray': 'text-gray-500',
    'black': 'text-black',
    'Black': 'text-black',
    'orange': 'text-orange-500',
    'Orange': 'text-orange-500',
    'slate': 'text-slate-500',
    'Slate': 'text-slate-500',
    'zinc': 'text-zinc-500',
    'Zinc': 'text-zinc-500',
    'neutral': 'text-neutral-500',
    'Neutral': 'text-neutral-500',
    'stone': 'text-stone-500',
    'Stone': 'text-stone-500',
    'amber': 'text-amber-500',
    'Amber': 'text-amber-500',
    'lime': 'text-lime-500',
    'Lime': 'text-lime-500',
    'emerald': 'text-emerald-500',
    'Emerald': 'text-emerald-500',
    'teal': 'text-teal-500',
    'Teal': 'text-teal-500',
    'cyan': 'text-cyan-500',
    'Cyan': 'text-cyan-500',
    'sky': 'text-sky-500',
    'Sky': 'text-sky-500',
    'violet': 'text-violet-500',
    'Violet': 'text-violet-500',
    'fuchsia': 'text-fuchsia-500',
    'Fuchsia': 'text-fuchsia-500',
    'rose': 'text-rose-500',
    'Rose': 'text-rose-500',
}

export const CHANGELOG_COLOR_SCHEMA: any = {
    "New": "green",
    "Enhancement": "yellow",
    "Refactor": "orange",
    "Removed": "red",
    "Feature": "purple"
}


export const customeJsonParser = (str: any, def: any = '') => {
    try {
        return JSON.parse(str);
    } catch (e) {
        return def;
    }
}

export const dateFormatter = (date: any) => {
    return moment(date).format('MMM DD, YYYY, hh:mm:ss A')
}

export const timeFormatter = (time: any) => {
    return moment(time, "HH:mm:ss.SSS").format("h:mm A")
}

export function currencyFormatter(amount: number, prefix?: string) {
    const formatter = new Intl.NumberFormat('en-LK', {
        style: 'currency',
        currency: 'LKR',
        currencyDisplay: 'code'
    });
    if (prefix) {
        let formattedString = formatter.format(amount);
        formattedString = formattedString.replace('LKR', prefix); // Replace 'LKR'
        return formattedString;
    }
    return formatter.format(amount);
}

export function stringIsEmpty(str: string): string {
    if (!str) return "N/A"
    const valueIsEmpty: boolean = (/^\s*$/.test(str) || str.length === 0);

    return valueIsEmpty ? "N/A" : str
}

export const formikValueSetter = (formik: any, base: any) => {
    if (formik && base && !isEmpty(formik) && !isEmpty(base)) {
        Object.keys(base).forEach(key => {
            formik.setFieldValue(key, base[key])
        })
    }
}

export const formikValueSanitizer = (baseObj: any) => {
    if (isEmpty(baseObj)) return {};

    let obj: any = {}
    for (const key in baseObj) {
        if (!(key.endsWith("_meta")) && key != "_field_change_log") {
            obj[key] = baseObj[key]
        }
    }

    return obj;
}

export const getFormikUpdatedFields = (formik: any) => {
    const diff: any = {};

    if (formik && !isEmpty(get(formik, "values._field_change_log", {}))) {
        const fieldChanges = get(formik, "values._field_change_log")

        for (let key in fieldChanges) {
            diff[key] = get(formik, ["values", key])
        }
    }

    return diff;
}

export const getNumber = (value: any) => {
    if (isNumber(value) && !isNaN(value)) {
        return value;
    } else {
        const num = toNumber(value);
        return isNaN(num) ? 1 : num;
    }
}

export const truncateToTwoDecimals = (number: number) => {
    return Math.floor(number * 100) / 100;
}

interface IPrintPDF {
    url: string,
    data: any,
    successMsg?: string,
    setLoading: any,
    disclosure: UseDisclosureProps
}

export const removeProtocol = (url: string = '') => {
    return url.replace(/(^\w+:|^)\/\//, '');
}

export const frappeErrorHandler = (error: any) => {
    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
    return htmlSanitizer(err_msg?.message || "An error occurred");
}

export const frappeErrorHandlerV2 = (error: any) => {
    //this function can detect and show all the error of the list
    let message = "An error occurred";

    try {
        const raw = error._server_messages;
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                const messages: string[] = [];

                for (const item of parsed) {
                    if (typeof item === "string") {
                        try {
                            const inner = JSON.parse(item)
                            messages.push(inner.message || inner)
                        } catch {
                            messages.push(item)
                        }
                    } else if (typeof item === "object" && item !== null) {
                        messages.push(item.message || JSON.stringify(item))
                    }
                }
                message = messages.join(",")
            }

        } else if (error.message) {
            message = error.message;
        }
    } catch (e) {
        message = "An unexpected error occurred";
    }

    return htmlSanitizer(message);
};


export const printPDF = ({ url, data, successMsg = "Print generated successfully", setLoading, disclosure }: IPrintPDF) => {
    setLoading(true);
    

    toast.promise(axios.post(url, data, { responseType: "blob", withCredentials: true }), {
        loading: "Generating...",
        success(response: any) {
            const blobURL = URL.createObjectURL(response.data);

            const iframe: any = document.createElement('iframe');
            document.body.appendChild(iframe);

            iframe.style.display = 'none';
            iframe.src = blobURL;

            iframe.onload = () => {
                setTimeout(() => {
                    iframe.focus();
                    // @ts-ignore
                    iframe.contentWindow.print();

                }, 1);
            }


            return successMsg;
        },
        error: (error: any) => {
            return "An error occurred";
        },
        finally: () => {
            setLoading(false);
            disclosure.onClose();
        }
    })
}

export enum COMPANY_SCOPE {
    FSMS = "FSMS",
    SSMS = "SSMS",
}

export const checkPopupBlocked = (): boolean => {
    const testWindow = window.open('', '_blank', 'width=1,height=1');

    if (!testWindow || testWindow.closed || typeof testWindow.closed === 'undefined') {
        return true; // Popup is blocked
    }

    testWindow.close();
    return false; // Popup is allowed
};