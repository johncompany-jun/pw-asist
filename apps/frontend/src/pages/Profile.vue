<script setup lang="ts">
import AccountInfo from '../components/profile/AccountInfo.vue'
import PasswordChange from '../components/profile/PasswordChange.vue'
import EmailSignature from '../components/profile/EmailSignature.vue'
</script>

<template>
  <div class="max-w-md mx-auto flex flex-col gap-6">
    <AccountInfo />
    <EmailSignature />
    <PasswordChange />
  </div>
</template>
