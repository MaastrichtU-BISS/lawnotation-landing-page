<template>
    <div :class="['card', { 'card-gijs': isGijs }]">
        <div class="member-container bg-beige">
            <div class="member-img">
                <img :src="imageUrl(imageName)" alt="" class="profile-photo" />
            </div>
            <div class="member-info flex flex-col gap-4">
                <h4>
                    <a class="underline font-bold" :href="link">{{ name }}</a>
                </h4>
                <slot></slot>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
const props = defineProps({
    imageName: String,
    link: String,
    name: String,
});

const isGijs = props.name === 'Prof. Gijs van Dijck';

function imageUrl(name: string) {
    return new URL(`../assets/img/${name}.jpg`, import.meta.url).href;
}
</script>

<style scoped>
.card-gijs {
  width: 100%;
  display: flex;
  justify-content: center;
  margin-bottom: 2%;
}

.card-gijs .member-container {
  height: 100%;
  justify-content: flex-start;
}
</style>