
const Label = ({
    htmlFor,
    children,
    required = false,
}) => {
    return (
        <label htmlFor={htmlFor} className="label dark:text-white" required={required}>
            {children}
            {required && (
                <span className="ml-1 text-red-500">*</span>

            )}
        </label>

    )
}

export default Label