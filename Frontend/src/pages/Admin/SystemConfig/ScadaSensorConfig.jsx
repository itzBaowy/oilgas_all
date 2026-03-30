import React, { useState, useEffect } from 'react';
import * as S from "./styles/ScadaSensorConfig.styled";
import PageHeader from '@/components/common/PageHeader';
import {
    Settings, AlertTriangle, Download, RotateCcw,
    Trash2, Clock, Lock, Calendar, UserX, X
} from 'lucide-react';
import { getLockoutPolicyService, updateLockoutPolicyService, getPasswordExpiryPolicyService, updatePasswordExpiryPolicyService, getAutoDeactivationPolicyService, updateAutoDeactivationPolicyService, getSessionTimeoutPolicyService, updateSessionTimeoutPolicyService } from '../../../services/Admin/ThresholdService';
import { toast } from 'sonner';

const SwitchItem = ({ label, defaultChecked = true, style, labelStyle }) => {
    const [isOn, setIsOn] = useState(defaultChecked);

    return (
        <S.Toggle
            style={style}
            onClick={(e) => {
                e.preventDefault();
                setIsOn(!isOn);
            }}
        >
            <S.ToggleLabel style={labelStyle}>{label}</S.ToggleLabel>
            <S.ToggleSwitch $active={isOn} />
        </S.Toggle>
    );
};

const ScadaSensorConfig = () => {
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isClearModalOpen, setIsClearModalOpen] = useState(false);
    const [lockoutPolicy, setLockoutPolicy] = useState({
        maxFailedAttempts: 5,
        lockoutDurationMinutes: 15,
    });
    const [passwordExpiryPolicy, setPasswordExpiryPolicy] = useState({
        expiryDays: 90,
        notifyDaysBefore: 7,
        enabled: true,
    });
    const [autoDeactivationPolicy, setAutoDeactivationPolicy] = useState({
        inactivityDays: 30,
        enabled: true,
    });
    const [sessionTimeoutPolicy, setSessionTimeoutPolicy] = useState({
        timeoutMinutes: 15,
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchLockoutPolicy();
        fetchPasswordExpiryPolicy();
        fetchAutoDeactivationPolicy();
        fetchSessionTimeoutPolicy();
    }, []);

    const fetchLockoutPolicy = async () => {
        try {
            const response = await getLockoutPolicyService();
            if (response.data?.data) {
                setLockoutPolicy(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch lockout policy:', error);
            toast.error('Failed to load lockout policy');
        }
    };

    const fetchPasswordExpiryPolicy = async () => {
        try {
            const response = await getPasswordExpiryPolicyService();
            if (response.data?.data) {
                setPasswordExpiryPolicy(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch password expiry policy:', error);
            toast.error('Failed to load password expiry policy');
        }
    };

    const fetchAutoDeactivationPolicy = async () => {
        try {
            const response = await getAutoDeactivationPolicyService();
            if (response.data?.data) {
                setAutoDeactivationPolicy(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch auto deactivation policy:', error);
            toast.error('Failed to load auto deactivation policy');
        }
    };

    const fetchSessionTimeoutPolicy = async () => {
        try {
            const response = await getSessionTimeoutPolicyService();
            if (response.data?.data) {
                setSessionTimeoutPolicy(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch session timeout policy:', error);
            toast.error('Failed to load session timeout policy');
        }
    };

    const handleApply = async () => {
        try {
            setIsLoading(true);
            await Promise.all([
                updateLockoutPolicyService(lockoutPolicy),
                updatePasswordExpiryPolicyService(passwordExpiryPolicy),
                updateAutoDeactivationPolicyService(autoDeactivationPolicy),
                updateSessionTimeoutPolicyService(sessionTimeoutPolicy),
            ]);
            toast.success('System configuration updated successfully');
        } catch (error) {
            console.error('Failed to update configuration:', error);
            toast.error(error.response?.data?.message || 'Failed to update configuration');
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmReset = () => {
        console.log("Đã Reset về mặc định!");
        setIsResetModalOpen(false);
    };

    const handleConfirmClear = () => {
        console.log("Đã Xóa trắng cấu hình!");
        setIsClearModalOpen(false);
    };

    return (
        <S.Container>
            <PageHeader
                title="SCADA / Sensor"
                highlight="Config"
                subtitle="Configure system parameters • Admin only"
                actions={
                    <S.ActionButtons>
                        <S.ActionButton onClick={() => setIsResetModalOpen(true)}><RotateCcw size={16} /> Reset</S.ActionButton>
                        <S.ActionButton onClick={() => setIsClearModalOpen(true)}><Trash2 size={16} /> Clear</S.ActionButton>
                        <S.ActionButton variant="primary" onClick={handleApply} disabled={isLoading}>
                            {isLoading ? 'Applying...' : 'Apply'}
                        </S.ActionButton>
                        <S.ActionButton variant="success"><Download size={16} /> Export</S.ActionButton>
                    </S.ActionButtons>
                }
            />

            <S.ConfigGrid>
                {/* 1. Session Timeout */}
                <S.ConfigCard>
                    <S.CardHeader $bg="#7324db">
                        <S.CardIcon><Clock size={20} /></S.CardIcon>
                        <S.CardTitle><S.CardTitleText>Session Timeout</S.CardTitleText><S.CardSubtitle>Inactive session expiry</S.CardSubtitle></S.CardTitle>
                    </S.CardHeader>
                    <S.CardBody>
                        <S.FormGroup>
                            <S.Label>Timeout Duration</S.Label>
                            <S.InputWrapper>
                                <S.Input 
                                    type="number" 
                                    min="1"
                                    max="480"
                                    value={sessionTimeoutPolicy.timeoutMinutes}
                                    onChange={(e) => setSessionTimeoutPolicy({...sessionTimeoutPolicy, timeoutMinutes: parseInt(e.target.value) || 1})}
                                />
                                <S.Unit>min</S.Unit>
                            </S.InputWrapper>
                            <S.HelpText>ⓘ User logged out after this many minutes of inactivity</S.HelpText>
                        </S.FormGroup>
                    </S.CardBody>
                </S.ConfigCard>

                {/* 2. Lockout Policy */}
                <S.ConfigCard>
                    <S.CardHeader $bg="#c9286b">
                        <S.CardIcon><Lock size={20} /></S.CardIcon>
                        <S.CardTitle><S.CardTitleText>Lockout Policy</S.CardTitleText><S.CardSubtitle>Failed login attempt limit</S.CardSubtitle></S.CardTitle>
                    </S.CardHeader>
                    <S.CardBody>
                        <S.FormGroup>
                            <S.Label>Max Failed Attempts</S.Label>
                            <S.InputWrapper>
                                <S.Input 
                                    type="number" 
                                    min="1"
                                    max="10"
                                    value={lockoutPolicy.maxFailedAttempts}
                                    onChange={(e) => setLockoutPolicy({...lockoutPolicy, maxFailedAttempts: parseInt(e.target.value) || 1})}
                                />
                                <S.Unit>times</S.Unit>
                            </S.InputWrapper>
                            <S.HelpText>ⓘ IP address locked after exceeding this limit</S.HelpText>
                        </S.FormGroup>
                        <S.FormGroup>
                            <S.Label>Lockout Duration</S.Label>
                            <S.InputWrapper>
                                <S.Input 
                                    type="number"
                                    min="1"
                                    max="60"
                                    value={lockoutPolicy.lockoutDurationMinutes}
                                    onChange={(e) => setLockoutPolicy({...lockoutPolicy, lockoutDurationMinutes: parseInt(e.target.value) || 1})}
                                />
                                <S.Unit>min</S.Unit>
                            </S.InputWrapper>
                            <S.HelpText>ⓘ Duration for which the IP remains locked</S.HelpText>
                        </S.FormGroup>
                    </S.CardBody>
                </S.ConfigCard>

                {/* 3. Password Expiry */}
                <S.ConfigCard>
                    <S.CardHeader $bg="#c77f1a">
                        <S.CardIcon><Calendar size={20} /></S.CardIcon>
                        <S.CardTitle><S.CardTitleText>Password Expiry</S.CardTitleText><S.CardSubtitle>Periodic password reset policy</S.CardSubtitle></S.CardTitle>
                    </S.CardHeader>
                    <S.CardBody>
                        <S.FormGroup>
                            <S.Label>Expiry Period</S.Label>
                            <S.InputWrapper>
                                <S.Input 
                                    type="number" 
                                    min="30"
                                    max="365"
                                    value={passwordExpiryPolicy.expiryDays}
                                    onChange={(e) => setPasswordExpiryPolicy({...passwordExpiryPolicy, expiryDays: parseInt(e.target.value) || 30})}
                                />
                                <S.Unit>days</S.Unit>
                            </S.InputWrapper>
                            <S.HelpText>ⓘ Users must change password after this many days</S.HelpText>
                        </S.FormGroup>
                        <S.FormGroup>
                            <S.Label>Notification Period</S.Label>
                            <S.InputWrapper>
                                <S.Input 
                                    type="number" 
                                    min="1"
                                    max="30"
                                    value={passwordExpiryPolicy.notifyDaysBefore}
                                    onChange={(e) => setPasswordExpiryPolicy({...passwordExpiryPolicy, notifyDaysBefore: parseInt(e.target.value) || 1})}
                                />
                                <S.Unit>days</S.Unit>
                            </S.InputWrapper>
                            <S.HelpText>ⓘ Notify users this many days before password expires</S.HelpText>
                        </S.FormGroup>
                    </S.CardBody>
                </S.ConfigCard>

                {/* 4. Auto Deactivation */}
                <S.ConfigCard>
                    <S.CardHeader $bg="#203ccbd1">
                        <S.CardIcon><UserX size={20} /></S.CardIcon>
                        <S.CardTitle><S.CardTitleText>Auto Deactivation</S.CardTitleText><S.CardSubtitle>Inactive account deactivation</S.CardSubtitle></S.CardTitle>
                    </S.CardHeader>
                    <S.CardBody>
                        <S.FormGroup>
                            <S.Label>Inactivity Threshold</S.Label>
                            <S.InputWrapper>
                                <S.Input 
                                    type="number" 
                                    min="1"
                                    max="365"
                                    value={autoDeactivationPolicy.inactivityDays}
                                    onChange={(e) => setAutoDeactivationPolicy({...autoDeactivationPolicy, inactivityDays: parseInt(e.target.value) || 1})}
                                />
                                <S.Unit>days</S.Unit>
                            </S.InputWrapper>
                            <S.HelpText>ⓘ Account deactivated if unused for this many days</S.HelpText>
                        </S.FormGroup>
                    </S.CardBody>
                </S.ConfigCard>
            </S.ConfigGrid>

        
            {isResetModalOpen && (
                <S.ModalOverlay onClick={() => setIsResetModalOpen(false)}>
                    <S.ModalContent onClick={(e) => e.stopPropagation()}>
                        <S.CloseButton onClick={() => setIsResetModalOpen(false)}>
                            <X size={20} />
                        </S.CloseButton>
                        <S.ModalHeader>
                            <h3>Reset to Defaults</h3>
                        </S.ModalHeader>
                        <S.WarningBox>
                            <S.WarningIconWrapper>
                                <RotateCcw size={22} />
                            </S.WarningIconWrapper>
                            <S.WarningTextContent>
                                <h4>Warning</h4>
                                <p>Are you sure you want to reset all system parameters and security policies to factory defaults? This will overwrite your current configuration.</p>
                            </S.WarningTextContent>
                        </S.WarningBox>
                        <S.ModalFooter>
                            <S.CancelButton onClick={() => setIsResetModalOpen(false)}>Cancel</S.CancelButton>
                            <S.ActionButton variant="danger" onClick={handleConfirmReset}>Confirm</S.ActionButton>
                        </S.ModalFooter>
                    </S.ModalContent>
                </S.ModalOverlay>
            )}

            {isClearModalOpen && (
                <S.ModalOverlay onClick={() => setIsClearModalOpen(false)}>
                    <S.ModalContent onClick={(e) => e.stopPropagation()}>
                        <S.CloseButton onClick={() => setIsClearModalOpen(false)}>
                            <X size={20} />
                        </S.CloseButton>
                        <S.ModalHeader>
                            <h3>Clear Configurations</h3>
                        </S.ModalHeader>
                        <S.WarningBox>
                            <S.WarningIconWrapper>
                                <AlertTriangle size={22} />
                            </S.WarningIconWrapper>
                            <S.WarningTextContent>
                                <h4>Danger</h4>
                                <p>This will clear all current system parameters and security policies. You will need to reconfigure everything manually. Do you wish to proceed?</p>
                            </S.WarningTextContent>
                        </S.WarningBox>
                        <S.ModalFooter>
                            <S.CancelButton onClick={() => setIsClearModalOpen(false)}>Cancel</S.CancelButton>
                            <S.ActionButton variant="danger" onClick={handleConfirmClear}>Confirm</S.ActionButton>
                        </S.ModalFooter>
                    </S.ModalContent>
                </S.ModalOverlay>
            )}

        </S.Container>
    );
};

export default ScadaSensorConfig;