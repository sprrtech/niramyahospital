import * as Yup from 'yup';

export const userSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    email: Yup.string().email('Invalid email address').required('Email is required'),
    age: Yup.number().min(18, 'Age must be at least 18').required('Age is required'),
});
