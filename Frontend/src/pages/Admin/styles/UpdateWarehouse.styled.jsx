

import styled from "styled-components";

const FormContainer = styled.div`
    background: #1e1e2d; /* Màu nền tối giống Dashboard */
    padding: 24px;
    border-radius: 12px;
    max-width: 800px;
    margin-top: 20px;
    color: white;
`;

const FormGroup = styled.div`
    margin-bottom: 20px;
    
    label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
color: hsl(var(--foreground));
    }
    
    input, select, textarea {
        width: 100%;
        padding: 12px;
        background: #2b2b40;
        border: 1px solid #3f3f55;
        border-radius: 8px;
        color: white;
        font-size: 14px;
        
        &:focus {
            outline: none;
            border-color: #3699ff;
        }
    }

    textarea {
        min-height: 100px;
        resize: vertical;
    }

    .error {
        color: #f64e60;
        font-size: 12px;
        margin-top: 4px;
    }
`;

const ButtonGroup = styled.div`
    display: flex;
    gap: 12px;
    margin-top: 30px;
    justify-content: flex-end;
`;

const Button = styled.button`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 8px;
    border: none;
    font-weight: 600;
    cursor: pointer;
    background: ${props => props.$primary ? "#3699ff" : "#3f3f55"};
    color: white;

    &:hover {
        opacity: 0.9;
    }
`;
