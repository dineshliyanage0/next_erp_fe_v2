interface IFormTester {
    title?: string
    formik: any
}

const FormTester = ({ formik = {}, title = "Form" }: IFormTester) => {

    return (
        <div className="border rounded bg-white p-3 hover:bg-gray-100 transition-all cursor-pointer">
            <p className="font-semibold mb-3">{title}</p>
            <p>{JSON.stringify(formik.values)}</p>
        </div>
    )
}

export default FormTester;