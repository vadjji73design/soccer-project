<template>
  <v-card class="page-end-info mt-12" flat>
    <v-divider></v-divider>
    <v-container fluid class="py-4">
      <v-row align="center" justify="center">
        <v-col cols="12" md="auto" class="d-flex justify-center align-center ga-2">
          <span class="text-body-2">
            Football stats viewer
          </span>
        </v-col>
      </v-row>
    </v-container>
  </v-card>
</template>


<style scoped>
.page-end-info {
  background-color: var(--v-theme-surface-light);
  color: var(--v-theme-on-surface-variant);
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.08);
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}
</style>